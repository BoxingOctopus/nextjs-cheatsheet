// Type-checks every ts/tsx sample in src/content against the real Next.js types.
// Needs a folder with next, react, zod and friends installed:
//   npm run check:samples -- /path/to/folder
// Each sample gets its own directory. '@/…' imports are stubbed, so this checks how the samples
// use Next.js, not the made-up app around them. Fences marked `nocheck` are skipped.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const target = process.argv[2];
if (!target) {
	console.error('Usage: npm run check:samples -- <folder with next installed>');
	process.exit(2);
}

const root = resolve(target);
const out = join(root, 'samples');
rmSync(out, { recursive: true, force: true });

const content = resolve(import.meta.dirname, '../src/content');
let count = 0;
for (const file of readdirSync(content).filter((f) => f.endsWith('.md'))) {
	const page = file.replace('.md', '');
	const md = readFileSync(join(content, file), 'utf8');
	// Samples in one section share a directory, so `./actions` next to a form resolves.
	for (const [s, section] of md.split(/^## /m).entries()) {
		for (const m of section.matchAll(/^```(tsx?) ([^\n]+)\n([\s\S]*?)^```$/gm)) {
			if (/\bnocheck\b/.test(m[2])) continue;
			const name = m[2].replace(/ \(.*\)$/, '').trim();
			const path = join(out, `${page}-${s}`, name);
			mkdirSync(dirname(path), { recursive: true });
			writeFileSync(path, m[3]);
			count++;
		}
	}
}

writeFileSync(
	join(out, 'stubs.d.ts'),
	`declare module '@/*';
declare module '@/public/*' { const image: import('next/image').StaticImageData; export default image }
declare module '*.css';
declare module 'next/root-params' { export function lang(): Promise<string> }
type PageProps<_Route extends string> = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };
type LayoutProps<_Route extends string> = { children: React.ReactNode; params: Promise<Record<string, string>> };
type RouteContext<_Route extends string> = { params: Promise<{ id: string }> };
`
);
writeFileSync(
	join(root, 'tsconfig.samples.json'),
	JSON.stringify({
		compilerOptions: {
			target: 'ES2022', lib: ['dom', 'dom.iterable', 'esnext'], strict: true, noEmit: true, skipLibCheck: true,
			module: 'esnext', moduleResolution: 'bundler', jsx: 'react-jsx', esModuleInterop: true,
			resolveJsonModule: true, moduleDetection: 'force', types: ['node', 'react', 'react-dom']
		},
		include: ['samples']
	})
);

try {
	execFileSync(join(root, 'node_modules/.bin/tsc'), ['-p', 'tsconfig.samples.json'], { cwd: root, stdio: 'inherit' });
	console.log(`${count} samples type-check.`);
} catch {
	console.error(`Type errors in the samples (${count} checked).`);
	process.exit(1);
}
