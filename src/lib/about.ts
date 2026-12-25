// The "what and why" section on the home page. Trusted, hand-written HTML.
export const about = {
	title: 'What Is Next.js, and Why Use It?',
	what: 'Next.js is a framework for building websites and apps with React, made by Vercel. React draws the interface. Next.js adds the rest: routes, rendering on the server, data fetching, caching and images.',
	why: [
		'<strong>Pages arrive with something on them.</strong> The server sends HTML, which helps the first visit and search engines.',
		'<strong>One project, front and back.</strong> Server Components can read your database, and Server Actions handle forms without a separate API.',
		'<strong>The tedious speed work is done.</strong> Images are resized, fonts are hosted, code is split and links are fetched ahead.',
		'<strong>You get all of React.</strong> That’s the most libraries, the most answers and the most people who already know it.'
	],
	not: [
		'<strong>It’s an app behind a login.</strong> If search engines never see it, React with Vite has fewer moving parts.',
		'<strong>It’s mostly words.</strong> A blog or docs site sends less JavaScript with a tool such as Astro.',
		'<strong>You want less to learn.</strong> What runs where, and what’s cached, takes a while to sink in. <a href="https://svelte.cheatsheets.boxingoctopus.io">SvelteKit</a> covers similar ground with fewer rules.'
	]
};
