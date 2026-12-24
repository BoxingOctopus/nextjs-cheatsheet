declare const __SITE_URL__: string;

declare module '*.md' {
	const sections: import('#lib/content.ts').Section[];
	export default sections;
}
