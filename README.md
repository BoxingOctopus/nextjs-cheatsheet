# 'use cheatsheet'

An unofficial [Next.js](https://nextjs.org) 16 cheat sheet by [Boxing Octopus Creative](https://boxingoctop.us). Built with SvelteKit and Flowbite, prerendered to static files.

| Page | What's on it |
| --- | --- |
| `/` | Routing, components, data, Server Actions, Proxy, metadata, assets |
| `/caching` | Cache Components: directives, lifetimes, invalidation, prefetch stages |
| `/recipes` | Auth, forms, modals, webhooks, share images, languages, Docker, tests |
| `/upgrade` | 15 to 16, Pages Router to App Router, supported versions |

## Run it

```bash
npm install
npm run dev
npm run check     # types
npm run build     # static site in build/
```

## Edit the content

Everything readable lives in `src/content/*.md`. `content-plugin.ts` turns it into data at build time, and its header comment lists the syntax. Diagrams are Svelte components in `src/lib/diagrams`.

The TypeScript samples are type-checked against the real Next.js:

```bash
mkdir -p /tmp/nextcheck && cd /tmp/nextcheck
npm init -y && npm i next@16.5.3 react@19 react-dom@19 typescript@5 @types/node @types/react @types/react-dom zod server-only @playwright/test @next/playwright
cd - && npm run check:samples -- /tmp/nextcheck
```

When Next.js moves on, update `nextVersion` in `src/lib/site.ts` too.

`node scripts/og.mjs` redraws the share image. It needs Playwright with Chromium installed.

## Colours mean something

The site is black and white. Blue, pink and amber are reserved for **static**, **cached** and **dynamic**. Please don't use them for decoration.

## Deploy

On Vercel, import the repo and leave the settings alone. Canonical links, share tags and the sitemap use the production domain, or `SITE_URL` if you set it.

Vercel's [brand guidelines](https://vercel.com/geist/brands) ask that its marks, including "Next.js", stay out of domain names, so pick a domain without it.

Next.js and related marks are trademarks of Vercel, Inc. or its affiliates in the US and other countries. This project isn't affiliated with or endorsed by Vercel.

## License

[![CC BY-NC-SA 4.0](static/cc-by-nc-sa.svg)](https://creativecommons.org/licenses/by-nc-sa/4.0/)

[A Boxing Octopus Creative Project](https://boxingoctop.us) is licensed in two parts:

- **Code samples** (the fenced code blocks in `src/content`): [MIT](LICENSE-MIT), so you can paste them into anything, paid work included.
- **Everything else**: [CC BY-NC-SA 4.0](LICENSE).

Neither covers the Next.js logo or the Creative Commons badge, which belong to their owners.
