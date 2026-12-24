## Start {#start}
New apps get TypeScript, Tailwind, ESLint, Turbopack, Cache Components and an `AGENTS.md` by default. You need Node 20.9 or newer.

### Create an app
```bash
npx create-next-app@latest my-app --yes
cd my-app
npm run dev      # http://localhost:3000
```

### CLI you'll actually use
| Command | What it does |
| --- | --- |
| `next dev` | Dev server with Turbopack. Writes to `.next/dev`, so it can run alongside a build |
| `next build` | Production build. Doesn't lint any more; run ESLint yourself |
| `next build --analyze` | Same build, plus a bundle report |
| `next build --debug-prerender` | Readable stack traces when prerendering fails |
| `next start` | Serve the production build |
| `next typegen` | Generate `PageProps`, `LayoutProps` and `RouteContext` types without building |
| `next upgrade` | Move to the latest version |
| `next info` | Version dump for bug reports |

### The config worth knowing
```ts next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,     // 'use cache' + static shells
  partialPrefetching: true,  // links prefetch the shell first
  reactCompiler: true,       // needs babel-plugin-react-compiler
  typedRoutes: true,         // typos in <Link href> become type errors
  images: {
    remotePatterns: [new URL('https://cdn.example.com/**')],
  },
  async redirects() {
    return [{ source: '/old/:slug', destination: '/blog/:slug', permanent: true }]
  },
}

export default nextConfig
```

## Files & Folders {#files}
Folders make the URL. Files with special names make the UI. A folder isn't public until it has a `page` or a `route`.

### From folder to URL
::diagram route-map

### Special files
| File | Job |
| --- | --- |
| `layout.tsx` | Shared UI. Stays mounted when you navigate between its children |
| `page.tsx` | The route's UI. Makes the URL public |
| `loading.tsx` | Suspense fallback around the page |
| `error.tsx` | Error boundary. Must be a Client Component |
| `global-error.tsx` | Catches root layout crashes. Brings its own `<html>` and `<body>` |
| `not-found.tsx` | Rendered when you call `notFound()` |
| `template.tsx` | A layout that remounts on navigation |
| `default.tsx` | Fallback for a parallel slot. Required for every slot since v16 |
| `route.ts` | HTTP endpoint. Can't share a folder level with `page.tsx` |
| `proxy.ts` | Runs before routing. Lives beside `app/`, one per project |

### How they nest
This is the order Next.js wraps them in. An `error.tsx` can't catch its own `layout.tsx`, because the layout is outside it.

::diagram nesting

### Folder name syntax
| Folder | Matches | You get |
| --- | --- | --- |
| `blog/[slug]` | `/blog/hello` | `{ slug: 'hello' }` |
| `shop/[...path]` | `/shop/a/b` | `{ path: ['a', 'b'] }` |
| `docs/[[...path]]` | `/docs` and `/docs/a/b` | `{}` or `{ path: ['a', 'b'] }` |
| `(marketing)/about` | `/about` | Group only, not in the URL |
| `_components/` | nothing | Private folder, never routed |
| `@modal/` | nothing | A slot, passed to the layout as a prop |
| `(.)photo` | sibling `/photo` | Intercepts the route, for modals |
| `(..)photo` | one level up | Counts route segments, not folders |
| `(...)photo` | from `app/` | Intercepts from the root |

## Pages & Layouts {#pages}
`params` and `searchParams` are promises. Await them. There is no synchronous fallback any more.

### A dynamic page
`PageProps` is a global type. You don't import it.

```tsx app/blog/[slug]/page.tsx
import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import { getPost, getPostSlugs } from '@/lib/posts'

// Prerender the slugs you know about
export async function generateStaticParams() {
  const slugs: string[] = await getPostSlugs()
  return slugs.map((slug) => ({ slug }))
}

export default function Page({ params }: PageProps<'/blog/[slug]'>) {
  return (
    <Suspense fallback={<p>Loading post…</p>}>
      <Post params={params} />
    </Suspense>
  )
}

async function Post({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = await getPost(slug) // a 'use cache' function
  if (!post) notFound()

  return <article>{post.title}</article>
}
```

### Root layout
```tsx app/layout.tsx
import { Geist } from 'next/font/google'
import './globals.css'

const geist = Geist({ subsets: ['latin'] })

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={geist.className}>
      <body>{children}</body>
    </html>
  )
}
```

### Search params
Reading them needs a real request, so keep the read inside `<Suspense>`.

```tsx app/search/page.tsx
import { Suspense } from 'react'
import { search } from '@/lib/search'

type Query = PageProps<'/search'>['searchParams']

export default function Page({ searchParams }: PageProps<'/search'>) {
  return (
    <Suspense fallback={<p>Searching…</p>}>
      <Results searchParams={searchParams} />
    </Suspense>
  )
}

async function Results({ searchParams }: { searchParams: Query }) {
  const { q } = await searchParams
  const term = Array.isArray(q) ? q[0] : (q ?? '')
  const hits: string[] = await search(term)

  return <ul>{hits.map((hit) => <li key={hit}>{hit}</li>)}</ul>
}
```

## Links & Navigation {#navigation}
`<Link>` prefetches when it scrolls into view, then swaps the page on the client.

### Link, and how eager it is
These levels assume Partial Prefetching is on.

```tsx app/ui/nav.tsx
import Link from 'next/link'

export function Nav() {
  return (
    <nav>
      {/* default: the route's reusable shell */}
      <Link href="/inbox">Inbox</Link>

      {/* plus content that depends on this URL */}
      <Link href="/message/42" prefetch>Message 42</Link>

      {/* plus anything held back with await navigation() */}
      <Link href="/message/43" prefetch="navigation">Next unread</Link>

      {/* nothing until the click */}
      <Link href="/archive" prefetch={false}>Archive</Link>
    </nav>
  )
}
```

### From code
```tsx app/ui/save-button.tsx
'use client'

import { usePathname, useRouter } from 'next/navigation'

export function SaveButton() {
  const router = useRouter()
  const pathname = usePathname()

  return (
    <button onClick={() => router.push(`${pathname}/saved`)}>
      Save
    </button>
  )
}
```

### Which one do I import?
Everything here comes from `next/navigation`. If your editor offers `next/router`, that's the Pages Router.

| API | Use it for | Where |
| --- | --- | --- |
| `useRouter()` | `push`, `replace`, `back`, `refresh`, `prefetch` | Client |
| `usePathname()` | Current path | Client |
| `useSearchParams()` | Current query string, read only | Client |
| `useParams()` | Dynamic segments | Client |
| `redirect()` | Temporary redirect. Throws, so call it outside `try` | Server, or during a client render |
| `permanentRedirect()` | Permanent redirect | Server, or during a client render |
| `notFound()` | Render `not-found.tsx` | Server |

### Pending state on a link
```tsx app/ui/link-hint.tsx
'use client'

import { useLinkStatus } from 'next/link'

// Render this inside a <Link>
export function LinkHint() {
  const { pending } = useLinkStatus()
  return <span aria-hidden className={pending ? 'hint is-pending' : 'hint'} />
}
```

## Server & Client {#components}
Components are Server Components until a file says `'use client'`. That line marks a door: everything the file imports goes to the browser too.

### Where the boundary falls
::diagram boundary

### Pick a side
| You need | Use |
| --- | --- |
| A database, a secret, the file system | Server |
| `await` in the component | Server |
| Less JavaScript in the browser | Server |
| `useState`, `useEffect`, event handlers | Client |
| `window`, `localStorage`, geolocation | Client |

### Push the boundary down
Keep the page on the server and make only the button a Client Component.

```tsx app/ui/like-button.tsx
'use client'

import { useState } from 'react'

export function LikeButton({ likes }: { likes: number }) {
  const [count, setCount] = useState(likes)
  return <button onClick={() => setCount(count + 1)}>♥ {count}</button>
}
```

### Server inside client
A Client Component can't import a Server Component, but it can receive one as `children`.

```tsx app/page.tsx
import { Modal } from '@/app/ui/modal' // 'use client'
import { Cart } from '@/app/ui/cart'   // Server Component

export default function Page() {
  return (
    <Modal>
      <Cart />
    </Modal>
  )
}
```

### Keep secrets on the server
The build fails if a Client Component ever imports this file.

```ts lib/billing.ts
import 'server-only'

export async function getInvoices(customerId: string) {
  const res = await fetch(`https://billing.example.com/${customerId}`, {
    headers: { Authorization: `Bearer ${process.env.BILLING_KEY}` },
  })
  return res.json()
}
```

> [!warn] Client Components also run on the server once, to make the first HTML. That's why `window` is undefined in there.

## Data & Streaming {#data}
Fetch in the component that needs the data. `fetch` isn't cached by default.

### Fetch in a Server Component [dynamic]
```tsx app/blog/posts.tsx
type Post = { id: string; title: string }

export async function Posts() {
  const res = await fetch('https://api.example.com/posts')
  if (!res.ok) throw new Error('Could not load posts')
  const posts: Post[] = await res.json()

  return <ul>{posts.map((post) => <li key={post.id}>{post.title}</li>)}</ul>
}
```

### Stream the slow part [static] [dynamic]
The heading and the fallback go out straight away. The posts follow when they're ready.

```tsx app/blog/page.tsx
import { Suspense } from 'react'
import { Posts } from './posts'

export default function Page() {
  return (
    <>
      <h1>Blog</h1>
      <Suspense fallback={<p>Loading posts…</p>}>
        <Posts />
      </Suspense>
    </>
  )
}
```

### Don't make a waterfall
Start both requests, then wait for both.

```tsx app/artist/[id]/profile.tsx
import { getAlbums, getArtist } from '@/lib/music'

export async function Profile({ id }: { id: string }) {
  const [artist, albums] = await Promise.all([getArtist(id), getAlbums(id)])
  return <h1>{artist.name}: {albums.length} albums</h1>
}
```

### Hand a promise to the client
Don't await it. The Client Component unwraps it with `use`, inside a `<Suspense>` you put around it.

```tsx app/ui/comments.tsx
'use client'

import { use } from 'react'

type Comment = { id: string; text: string }

export function Comments({ comments }: { comments: Promise<Comment[]> }) {
  return use(comments).map((c) => <p key={c.id}>{c.text}</p>)
}
```

### Cache it [cached]
The short version. The [caching page](/caching) has the long one.

```ts lib/products.ts
import { cacheLife, cacheTag } from 'next/cache'
import { db } from '@/lib/db'

export async function getProducts() {
  'use cache'
  cacheLife('hours')
  cacheTag('products')
  return db.query('SELECT * FROM products')
}
```

## Server Actions {#actions}
A function marked `'use server'` that the browser can call. It's also a public POST endpoint, so check who's asking every time.

### What happens on submit
::diagram action-trip

### The action
```ts app/posts/actions.ts
'use server'

import { updateTag } from 'next/cache'
import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'

export type FormState = { error?: string }

export async function createPost(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const session = await auth()
  if (!session?.user) return { error: 'Sign in first.' }

  const title = String(formData.get('title') ?? '').trim()
  if (!title) return { error: 'Give it a title.' }

  const post = await db.post.create({
    data: { title, authorId: session.user.id },
  })

  updateTag('posts')            // the author sees it right away
  redirect(`/posts/${post.id}`) // throws, so nothing after this runs
}
```

### The form
```tsx app/posts/form.tsx
'use client'

import { useActionState } from 'react'
import { createPost } from './actions'

export function PostForm() {
  const [state, action, pending] = useActionState(createPost, {})

  return (
    <form action={action}>
      <label htmlFor="title">Title</label>
      <input id="title" name="title" required />
      {state.error && <p role="alert">{state.error}</p>}
      <button disabled={pending}>{pending ? 'Saving…' : 'Save'}</button>
    </form>
  )
}
```

### Optimistic UI
```tsx app/ui/todos.tsx
'use client'

import { useOptimistic } from 'react'
import { addTodo } from '@/app/actions'

export function Todos({ todos }: { todos: string[] }) {
  const [shown, addShown] = useOptimistic(
    todos,
    (current, next: string) => [...current, next]
  )

  async function submit(formData: FormData) {
    const text = String(formData.get('text'))
    addShown(text)
    await addTodo(text)
  }

  return (
    <form action={submit}>
      <ul>{shown.map((todo, i) => <li key={i}>{todo}</li>)}</ul>
      <input name="text" aria-label="New to-do" />
    </form>
  )
}
```

> [!tip] Actions run one at a time per client. They're for mutations, not for loading data.

## Route Handlers {#route-handlers}
Plain Web `Request` in, `Response` out. Use them for webhooks, public APIs and anything that isn't your own UI.

### GET and POST [dynamic]
```ts app/api/posts/route.ts
import type { NextRequest } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  const page = Number(request.nextUrl.searchParams.get('page') ?? 1)
  return Response.json(await db.post.list({ page }))
}

export async function POST(request: Request) {
  const body = await request.json()
  const post = await db.post.create({ data: body })
  return Response.json(post, { status: 201 })
}
```

### With a dynamic segment
```ts app/api/posts/[id]/route.ts
import type { NextRequest } from 'next/server'
import { db } from '@/lib/db'

export async function DELETE(
  _request: NextRequest,
  ctx: RouteContext<'/api/posts/[id]'>
) {
  const { id } = await ctx.params
  await db.post.delete({ id })
  return new Response(null, { status: 204 })
}
```

### Finish work after the response
`after` runs once the response is sent. It isn't retried, so don't put payments in it.

```ts app/api/checkout/route.ts
import { after } from 'next/server'
import { logSale, placeOrder } from '@/lib/orders'

export async function POST(request: Request) {
  const order = await placeOrder(await request.json())
  after(() => logSale(order.id))
  return Response.json({ id: order.id })
}
```

## Request & Proxy {#proxy}
`middleware.ts` became `proxy.ts` in v16. It runs on Node.js and that can't be changed.

### Order of play
::diagram request-order

### Redirect, rewrite, set a header
```ts proxy.ts
import { NextResponse, type NextRequest } from 'next/server'

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // A quick nudge, not a security check
  if (pathname.startsWith('/dashboard') && !request.cookies.has('session')) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  if (pathname === '/home') {
    return NextResponse.rewrite(new URL('/', request.url))
  }

  const response = NextResponse.next()
  response.headers.set('x-frame-options', 'DENY')
  return response
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|.*\\.png$).*)'],
}
```

> [!warn] Proxy isn't an authorization boundary. Since December 2026 the Next.js team treats proxy bypasses as ordinary bugs, not vulnerabilities. Check permissions next to the data.

### Cookies and headers [dynamic]
Both are async. You can read cookies anywhere on the server, but only set them in an action, a Route Handler or Proxy.

```ts app/actions.ts
'use server'

import { cookies, headers } from 'next/headers'

export async function setTheme(theme: 'light' | 'dark') {
  const jar = await cookies()
  jar.set('theme', theme, { httpOnly: true, secure: true, sameSite: 'lax' })

  const agent = (await headers()).get('user-agent')
  console.log('theme changed from', agent)
}
```

## Errors {#errors}
Return the errors you expect. Throw the ones you don't.

### error.tsx
`retry()` fetches the segment again, Server Components included.

```tsx app/dashboard/error.tsx
'use client'

import { useEffect } from 'react'

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  useEffect(() => console.error(error), [error])

  return (
    <div role="alert">
      <h2>That didn’t load.</h2>
      <button onClick={() => retry()}>Try again</button>
    </div>
  )
}
```

### Boundary around one component
`catchError` leaves `redirect()` and `notFound()` alone, which a hand-made boundary won't.

```tsx app/ui/widget-boundary.tsx
'use client'

import { catchError, type ErrorInfo } from 'next/error'

function Fallback({ title }: { title: string }, { retry }: ErrorInfo) {
  return (
    <p>
      {title} is unavailable.{' '}
      <button onClick={() => retry()}>Try again</button>
    </p>
  )
}

export const WidgetBoundary = catchError(Fallback)
```

### Errors you'll meet
| You see | It means |
| --- | --- |
| Next.js encountered uncached data during prerendering | Add `'use cache'`, or wrap the component in `<Suspense>` |
| `params` should be awaited | It's a promise now: `const { slug } = await params` |
| Hydration failed | Server and browser HTML differ. Look for dates, `Math.random()` or `window` checks |
| Failed to find Server Action | The page is from an older deployment, or your servers don't share an encryption key |
| `useState` only works in a Client Component | Add `'use client'` to that file |
| Event handlers cannot be passed to Client Component props | Same fix: move the handler into a `'use client'` file |

## Metadata & SEO {#metadata}
Export it from a `page` or `layout`. Server Components only.

### Static and dynamic
```tsx app/blog/[slug]/metadata-example.tsx
import type { Metadata } from 'next'
import { getPost } from '@/lib/posts'

// Either a plain object: export const metadata: Metadata = { … }
// or a function when it depends on data:
export async function generateMetadata({
  params,
}: PageProps<'/blog/[slug]'>): Promise<Metadata> {
  const { slug } = await params
  const post = await getPost(slug)

  return {
    title: post.title,
    description: post.summary,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: { type: 'article', images: [post.cover] },
  }
}
```

### Title template
```ts app/shared-metadata.ts
import type { Metadata } from 'next'

export const metadata: Metadata = {
  metadataBase: new URL('https://example.com'),
  title: { template: '%s | Acme', default: 'Acme' },
}
```

### Files that become tags
| File in `app/` | Result |
| --- | --- |
| `favicon.ico`, `icon.png`, `apple-icon.png` | Icons |
| `opengraph-image.png` or `.tsx` | Share image |
| `sitemap.ts` | `/sitemap.xml` |
| `robots.ts` | `/robots.txt` |
| `manifest.ts` | Web app manifest |

```ts app/sitemap.ts
import type { MetadataRoute } from 'next'
import { getPosts } from '@/lib/posts'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts: { slug: string; updatedAt: Date }[] = await getPosts()
  return posts.map((post) => ({
    url: `https://example.com/blog/${post.slug}`,
    lastModified: post.updatedAt,
  }))
}
```

## Images, Fonts & Scripts {#assets}
Components that stop the page jumping around while it loads.

### Image
Give it a size or `fill`. For the hero image, load it eagerly. `priority` is deprecated.

```tsx app/ui/pictures.tsx
import Image from 'next/image'
import team from '@/public/team.jpg'

export function Pictures() {
  return (
    <>
      <Image src="/hero.jpg" alt="Our workshop" width={1200} height={600}
        loading="eager" fetchPriority="high" />

      <Image src={team} alt="The team at lunch" placeholder="blur" />

      <div style={{ position: 'relative', height: 320 }}>
        <Image src="https://cdn.example.com/map.png" alt="Map to the shop"
          fill sizes="(max-width: 768px) 100vw, 50vw" />
      </div>
    </>
  )
}
```

### Fonts
Downloaded at build time and served from your own domain.

```tsx app/fonts.ts
import { Geist_Mono } from 'next/font/google'
import localFont from 'next/font/local'

export const mono = Geist_Mono({ subsets: ['latin'], variable: '--font-mono' })
export const brand = localFont({ src: './fonts/brand.woff2', display: 'swap' })
```

### Third-party scripts
| `strategy` | Loads |
| --- | --- |
| `beforeInteractive` | Before any Next.js code. Root layout only |
| `afterInteractive` | Early, after some hydration. The default |
| `lazyOnload` | When the browser is idle |

### Load heavy components later
```tsx app/ui/report.tsx
'use client'

import dynamic from 'next/dynamic'

const Chart = dynamic(() => import('@/app/ui/chart'), {
  ssr: false,
  loading: () => <p>Drawing chart…</p>,
})

export function Report() {
  return <Chart />
}
```

## Environment {#env}
Server-only unless the name starts with `NEXT_PUBLIC_`. Those are pasted into the browser bundle at build time, so changing one means rebuilding.

### Which file wins
The first match wins, reading top to bottom.

| Order | Source |
| --- | --- |
| 1 | `process.env` |
| 2 | `.env.development.local` or `.env.production.local` |
| 3 | `.env.local` (skipped in tests) |
| 4 | `.env.development` or `.env.production` |
| 5 | `.env` |

### Public or private
```bash .env.local
DATABASE_URL=postgres://localhost/app   # server only
NEXT_PUBLIC_SITE_NAME=Acme              # visible to everyone
```

> [!warn] `process.env[name]` with a variable name is never inlined. Write the whole thing out: `process.env.NEXT_PUBLIC_SITE_NAME`.
