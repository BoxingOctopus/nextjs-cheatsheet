// Turns src/content/*.md into structured data at build time, so the pages ship no Markdown
// parser and no syntax highlighter.
//
//   ## Section {#id}          a section, followed by its intro
//   ### Entry [cached]        an entry, with optional render-state tags
//   ```tsx app/page.tsx       a code sample and its file name (add `nocheck` to skip type-checking)
//   ::diagram name            a diagram from src/lib/diagrams
//   > [!tip] / > [!warn]      a callout
import { marked, type Tokens } from 'marked';
import { createCssVariablesTheme, createHighlighter } from 'shiki';
import type { Plugin } from 'vite';
import type { Block, Entry, RenderState, Section } from './src/lib/content.ts';

const theme = createCssVariablesTheme({ name: 'vars', variablePrefix: '--t-' });
const langs = ['ts', 'tsx', 'bash', 'docker', 'go'];

const inline = (md: string) => marked.parseInline(md, { async: false });
const slug = (s: string) => s.toLowerCase().replace(/<[^>]+>|[`']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function content(): Plugin {
	const highlighter = createHighlighter({ themes: [theme], langs });

	async function highlight(code: string, lang: string) {
		const html = (await highlighter).codeToHtml(code, { lang, theme: 'vars' });
		return (
			html
				.replace(/^<pre[^>]*>/, '')
				.replace(/<\/pre>$/, '')
				.replace(/ style="color:var\(--t-token-([\w-]+)\)"/g, ' class="t-$1"')
				.replace(/ style="color:var\(--t-foreground\)"/g, '')
				// Colour the bits that decide how something renders
				.replace(/class="t-comment">(\/\* (?:[\w ]+ )?(static|cached|dynamic) \*\/)/g, 'class="s-$2">$1')
				.replace(/class="t-string-expression">(\s*'use cache(?:: \w+)?')/g, 'class="s-cached">$1')
		);
	}

	async function parse(md: string): Promise<Section[]> {
		const sections: Section[] = [];
		let entry: Entry | undefined;

		for (const token of marked.lexer(md)) {
			if (token.type === 'space') continue;
			if (token.type === 'heading' && token.depth === 2) {
				const [, title, id] = /^(.*?)\s*\{#([\w-]+)\}$/.exec(token.text) ?? [];
				if (!id) throw new Error(`Section "${token.text}" needs an {#id}`);
				sections.push({ id, title, intro: '', entries: [] });
				entry = undefined;
				continue;
			}
			const section = sections.at(-1);
			if (!section) throw new Error('Content before the first ## section');
			if (token.type === 'heading') {
				const states = [...token.text.matchAll(/\[(static|cached|dynamic)\]/g)].map((m) => m[1] as RenderState);
				const title = token.text.replace(/\s*\[(static|cached|dynamic)\]/g, '');
				entry = { id: `${section.id}-${slug(title)}`, title: inline(title), states, blocks: [] };
				section.entries.push(entry);
				continue;
			}
			if (!entry) {
				section.intro += (section.intro ? ' ' : '') + inline((token as Tokens.Paragraph).text);
				continue;
			}
			entry.blocks.push(await block(token as Tokens.Generic));
		}
		return sections;
	}

	async function block(token: Tokens.Generic): Promise<Block> {
		if (token.type === 'code') {
			const [, lang, meta = ''] = /^(\w+)\s*(.*)$/.exec(token.lang ?? '') ?? [];
			if (!langs.includes(lang)) throw new Error(`Unknown code language "${token.lang}"`);
			return { type: 'code', lang, file: meta.replace(/\s*nocheck$/, ''), html: await highlight(token.text, lang) };
		}
		if (token.type === 'table') {
			const t = token as Tokens.Table;
			return { type: 'table', head: t.header.map((c) => inline(c.text)), rows: t.rows.map((r) => r.map((c) => inline(c.text))) };
		}
		if (token.type === 'blockquote') {
			const [, kind, text] = /^\[!(tip|warn)\]\s*([\s\S]*)$/.exec(token.text) ?? [];
			if (!kind) throw new Error(`Callouts start with [!tip] or [!warn]: ${token.text}`);
			return { type: 'note', kind: kind as 'tip' | 'warn', html: inline(text) };
		}
		if (token.type === 'paragraph') {
			const diagram = /^::diagram ([\w-]+)$/.exec(token.text);
			return diagram ? { type: 'diagram', name: diagram[1] } : { type: 'text', html: inline(token.text) };
		}
		throw new Error(`Unsupported Markdown: ${token.type}`);
	}

	return {
		name: 'cheatsheet-content',
		enforce: 'pre',
		async transform(src, id) {
			if (!id.includes('/src/content/') || !id.endsWith('.md')) return;
			return { code: `export default ${JSON.stringify(await parse(src))}`, map: null };
		}
	};
}
