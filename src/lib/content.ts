export type RenderState = 'static' | 'cached' | 'dynamic';

/** `html` fields are built from our own Markdown in src/content, so they're safe for {@html}. */
export type Block =
	| { type: 'text'; html: string }
	| { type: 'code'; lang: string; file: string; html: string }
	| { type: 'table'; head: string[]; rows: string[][] }
	| { type: 'note'; kind: 'tip' | 'warn'; html: string }
	| { type: 'diagram'; name: string };

export interface Entry {
	id: string;
	title: string;
	states: RenderState[];
	blocks: Block[];
}

export interface Section {
	id: string;
	title: string;
	intro: string;
	entries: Entry[];
}

const plain = (html: string) =>
	html
		.replace(/<[^>]+>/g, '')
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&#39;|&#x27;/g, "'")
		.replace(/&quot;/g, '"')
		.replace(/&amp;/g, '&');

/** Everything searchable about an entry, lowercased. */
export function searchText(section: Section, entry: Entry): string {
	const parts = [section.title, entry.title, ...entry.states];
	for (const b of entry.blocks) {
		if (b.type === 'table') parts.push(...b.head, ...b.rows.flat());
		else if (b.type === 'diagram') parts.push(b.name.replace(/-/g, ' '));
		else parts.push(b.html);
		if (b.type === 'code') parts.push(b.file);
	}
	return plain(parts.join(' ')).toLowerCase();
}
