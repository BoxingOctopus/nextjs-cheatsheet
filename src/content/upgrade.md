## Where Things Stand {#versions}
Checked against the Next.js 16.5.3 docs on 24 December 2026.

### Release line
::diagram version-line

### Support
| Version | Status |
| --- | --- |
| 16 | Active LTS. Supported through late 2028 |
| 15 | Maintenance. Security fixes until 31 January 2027 |
| 14 and older | No more security fixes |
| 17 | Due early 2027. Turbopack only, Cache Components on by default |

> [!warn] The December 2026 security release fixed five high-severity bugs. Run at least **16.5.2** or **15.5.31**.

## 15 to 16 {#sixteen}
Let the codemod do the boring part, then work down the table.

### Run this first
```bash
npx @next/codemod@canary upgrade latest

# if you still read params or cookies() without await:
npx @next/codemod@canary next-async-request-api .
```

### Or hand it to a coding agent
```bash
npx next@canary upgrade --agent=latest
```

### What breaks
| Change | Do this |
| --- | --- |
| Sync `params`, `searchParams`, `cookies()`, `headers()` removed | Await them |
| Turbopack is the default for builds | Move your `webpack` config over, or pass `--webpack` for now |
| `middleware.ts` renamed | `proxy.ts`, exporting `proxy` |
| `revalidateTag(tag)` | `revalidateTag(tag, 'max')`, or `updateTag(tag)` in an action |
| `next lint` removed | Run `eslint` directly |
| Parallel slots need a fallback | Add `default.tsx` to each one |
| `images.domains` deprecated | `images.remotePatterns` |
| Image `quality` limited to 75 | List the others in `images.qualities` |
| `priority` on `<Image>` deprecated | `preload`, or `loading="eager"` |
| Node 18 dropped | Node 20.9 or newer |

### Before and after
```tsx app/blog/[slug]/page.tsx (v14) nocheck
export default function Page({ params }) {
  return <h1>{params.slug}</h1>
}
```
```tsx app/blog/[slug]/page.tsx (v16)
export default async function Page({ params }: PageProps<'/blog/[slug]'>) {
  const { slug } = await params
  return <h1>{slug}</h1>
}
```

## Pages Router to App Router {#pages-router}
Both routers can live in one project. Move a route at a time.

### Translation table
| `pages/` | `app/` |
| --- | --- |
| `pages/index.tsx` | `app/page.tsx` |
| `pages/blog/[slug].tsx` | `app/blog/[slug]/page.tsx` |
| `_app.tsx` and `_document.tsx` | `app/layout.tsx` |
| `_error.tsx` | `error.tsx` |
| `404.tsx` | `not-found.tsx` |
| `pages/api/*.ts` | `app/api/*/route.ts` |
| `getServerSideProps` | `await` in a Server Component |
| `getStaticProps` | `'use cache'` with `cacheLife` |
| `getStaticPaths` | `generateStaticParams` |
| `next/head` | `metadata` or `generateMetadata` |
| `useRouter` from `next/router` | `useRouter` from `next/navigation` |

### getServerSideProps, translated
```tsx pages/orders.tsx nocheck
export async function getServerSideProps() {
  return { props: { orders: await getOrders() } }
}

export default function Orders({ orders }) {
  return <OrderList orders={orders} />
}
```
```tsx app/orders/page.tsx
import { Suspense } from 'react'
import { OrderList } from '@/app/ui/order-list'
import { getOrders } from '@/lib/orders'

export default function Page() {
  return (
    <Suspense fallback={<p>Loading orders…</p>}>
      <Orders />
    </Suspense>
  )
}

async function Orders() {
  return <OrderList orders={await getOrders()} />
}
```

## Turn On Cache Components {#adopt}
It becomes the default in v17, so it's worth doing while it's optional.

### Two flags
```ts next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
}

export default nextConfig
```

### Then, in order
| Step | What to do |
| --- | --- |
| 1 | Delete `dynamic`, `revalidate` and `fetchCache` exports |
| 2 | Run `next dev` and click around. The overlay names each component that blocks |
| 3 | Same for everyone? Add `'use cache'` and a `cacheLife` |
| 4 | Different per person? Wrap it in `<Suspense>` |
| 5 | Can't fix a page yet? Set `export const instant = false` on it |
| 6 | Run `next build`. Add `--debug-prerender` if it complains |

## What's New in 16.x {#new}
The parts that change how you write code.

### By release
| Version | Worth knowing |
| --- | --- |
| 16.5 | `next build --analyze`, remote cache entries that survive deploys, `prefetch="navigation"`, faster Turbopack builds |
| 16.4 | Cache Components recommended for every app, `ensureStatic`, `prefetch()` and `navigation()`, React 19.3 |
| 16.3 | Partial Prefetching, `catchError`, `next/root-params`, `import.meta.glob`, up to 90% less dev memory |
| 16.2 | Stable Adapter API, `AGENTS.md` in new apps |
| 16.0 | `'use cache'`, `proxy.ts`, `updateTag`, Turbopack by default |

### Go inside Next.js (experimental)
Turn on `experimental.goRoutes`, install Go 1.24 or newer, and one route can be Go while the rest stays TypeScript.

```go app/api/hello/route.go
package route

import (
	"fmt"
	"net/http"
)

func GET(w http.ResponseWriter, r *http.Request) {
	fmt.Fprintln(w, "Hello from Go!")
}
```
