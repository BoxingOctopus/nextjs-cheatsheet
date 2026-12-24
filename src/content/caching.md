## Three Kinds of Output {#kinds}
With Cache Components on, every bit of a page is one of three things. You choose per component, not per route.

### Decide in ten seconds
::diagram cache-decision

### All three on one page [static] [cached] [dynamic]
```tsx app/shop/page.tsx
import { Suspense } from 'react'
import { cookies } from 'next/headers'
import { cacheLife, cacheTag } from 'next/cache'
import { db } from '@/lib/db'

export default function Page() {
  return (
    <>
      <h1>Shop</h1>                               {/* static */}
      <Products />                                {/* cached */}
      <Suspense fallback={<p>Loading cart…</p>}>  {/* fallback is static */}
        <Cart />                                  {/* dynamic */}
      </Suspense>
    </>
  )
}

async function Products() {
  'use cache'
  cacheLife('hours')
  cacheTag('products')

  const products: { id: string; name: string }[] = await db.products.all()
  return <ul>{products.map((p) => <li key={p.id}>{p.name}</li>)}</ul>
}

async function Cart() {
  const id = (await cookies()).get('cart')?.value
  const cart = await db.carts.find(id)
  return <p>{cart?.items.length ?? 0} in your cart</p>
}
```

### What makes something dynamic
| You used | Fix |
| --- | --- |
| `fetch`, a database, async file reads | `'use cache'` if it can be shared, otherwise `<Suspense>` |
| `cookies()`, `headers()`, `searchParams` | `<Suspense>`, as close to the read as you can |
| `params` without `generateStaticParams` | List the params you know, wrap the read in `<Suspense>` |
| `Math.random()`, `Date.now()`, `crypto.randomUUID()` | `await io()` first inside `<Suspense>`, or cache the value |

## The Directives {#directives}
A string at the top of an async function, a component or a whole file.

### Three flavours
| | `'use cache'` | `'use cache: remote'` | `'use cache: private'` |
| --- | --- | --- | --- |
| Stored | In memory, plus the static shell | Your remote cache handler | The visitor's browser |
| Shared between users | Yes | Yes | No |
| Can read `cookies()` | No, pass values in | No, pass values in | Yes |
| Survives a deploy | Only with a durable handler | Yes, if the code didn't change | Doesn't apply |
| Reach for it when | Default choice | Memory cache misses too often | You want personal data in a prefetch |

### Arguments are the cache key [cached]
Everything you pass in, or close over, makes a separate entry. Read the cookie outside and pass the value.

```tsx app/account/plan.tsx
import { cookies } from 'next/headers'
import { cacheLife } from 'next/cache'
import { getPlan } from '@/lib/plans'

// Render this inside <Suspense>
export async function CurrentPlan() {
  const tier = (await cookies()).get('tier')?.value ?? 'free'
  return <PlanDetails tier={tier} />
}

async function PlanDetails({ tier }: { tier: string }) {
  'use cache'
  cacheLife('days')
  const plan = await getPlan(tier) // one entry per tier, not per user
  return <p>{plan.name}</p>
}
```

> [!tip] A user ID as an argument means one entry per user. That's fine for a prefetch, and a poor use of a remote cache.

### Cache in a Route Handler [cached]
`'use cache'` can't go directly in the handler. Put it in a helper.

```ts app/api/products/route.ts
import { cacheLife } from 'next/cache'
import { db } from '@/lib/db'

async function getProducts() {
  'use cache'
  cacheLife('hours')
  return db.products.all()
}

export async function GET() {
  return Response.json(await getProducts())
}
```

## How Long It Lasts {#lifetime}
`cacheLife` sets three clocks. `stale` is for the browser. `revalidate` and `expire` are for the server.

### The three clocks
::diagram cache-clock

### Built-in profiles
| Profile | stale | revalidate | expire | Good for |
| --- | --- | --- | --- | --- |
| `seconds` | 30 s | 1 s | 1 min | Live scores |
| `minutes` | 5 min | 1 min | 1 hour | News, feeds |
| `hours` | 5 min | 1 hour | 1 day | Stock, weather |
| `days` | 5 min | 1 day | 1 week | Articles |
| `weeks` | 5 min | 1 week | 30 days | Podcasts |
| `max` | 5 min | 30 days | 1 year | Legal pages |
| `default` | 5 min | 15 min | never | What you get if you say nothing |

> [!warn] `seconds` is too short to prerender. It leaves a dynamic hole, so wrap it in `<Suspense>`.

### Your own profile
```ts next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  cacheLife: {
    editorial: {
      stale: 600,       // 10 minutes
      revalidate: 3600, // 1 hour
      expire: 86400,    // 1 day
    },
  },
}

export default nextConfig
```

## Making It Fresh {#invalidate}
Tag it when you cache it, then name the tag when it changes.

### Which function?
::diagram invalidate

### In an action: the author sees their change
```ts app/products/actions.ts
'use server'

import { updateTag } from 'next/cache'
import { requireAdmin } from '@/lib/auth'
import { db } from '@/lib/db'

export async function renameProduct(id: string, name: string) {
  await requireAdmin()
  await db.products.update(id, { name })
  updateTag('products')
}
```

### From a webhook: everyone else catches up
Visitors keep getting the old copy while the new one is made.

```ts app/api/cms/route.ts
import { revalidateTag } from 'next/cache'

export async function POST(request: Request) {
  if (request.headers.get('x-cms-secret') !== process.env.CMS_SECRET) {
    return new Response('Nope', { status: 401 })
  }

  const { tag } = await request.json()
  revalidateTag(tag, 'max') // the second argument is required now
  return Response.json({ ok: true })
}
```

## Prefetch Stages {#stages}
A route loads in up to three steps. You decide what goes in each.

### What loads when
::diagram prefetch-stages

### Hold back the expensive bit
```tsx app/message/[id]/thread.tsx
import { navigation } from 'next/cache'
import { getThread } from '@/lib/mail' // a 'use cache' function

// Render this inside <Suspense>
export async function Thread({ id }: { id: string }) {
  await navigation() // skip this during a prefetch
  const messages: { id: string; body: string }[] = await getThread(id)
  return messages.map((m) => <p key={m.id}>{m.body}</p>)
}
```

### Make the build enforce it [static]
With `'navigation'`, one stray `cookies()` call fails the build instead of quietly costing you a server render.

```tsx app/blog/layout.tsx
export const ensureStatic = 'navigation'

export default function Layout({ children }: LayoutProps<'/blog'>) {
  return <main>{children}</main>
}
```

| Value | Must be static |
| --- | --- |
| `'shell'` | The part a default link loads |
| `'prefetch'` | That, plus what `<Link prefetch>` loads |
| `'navigation'` | The whole route |

### Let a page block on purpose
Use this when a page has nothing useful to show early. Development stops flagging it.

```tsx app/admin/audit/page.tsx
import { getAuditLog } from '@/lib/audit'

export const instant = false

export default async function Page() {
  const rows: string[] = await getAuditLog()
  return <pre>{rows.join('\n')}</pre>
}
```

## Without Cache Components {#previous}
Older apps cache whole routes with exported constants. These still work in v16 when `cacheComponents` is off.

### Old to new
| Previous model | With Cache Components |
| --- | --- |
| `export const dynamic = 'force-dynamic'` | Delete it. Dynamic is the default |
| `export const dynamic = 'force-static'` | `'use cache'` with a long `cacheLife` |
| `export const revalidate = 3600` | `'use cache'` and `cacheLife('hours')` |
| `fetch(url, { next: { tags } })` | `cacheTag()` in a cached function |
| `unstable_cache(fn, keys)` | `'use cache'`. Arguments become the key |
| `experimental.ppr` | `cacheComponents: true` |
