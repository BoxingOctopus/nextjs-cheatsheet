## Auth That Holds {#auth}
Check the session where you read the data. Pages, layouts and Proxy are all easy to go around.

### Where to check
::diagram auth-layers

### Data access layer
`cache` from React means the lookup runs once per request, however many components ask.

```ts data/session.ts
import 'server-only'
import { cache } from 'react'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { verifyToken } from '@/lib/token'

export const getUser = cache(async () => {
  const token = (await cookies()).get('session')?.value
  const user: { id: string; isAdmin: boolean } | null = token
    ? await verifyToken(token)
    : null

  if (!user) redirect('/login')
  return user
})
```

### Authorize the row, return less
```ts data/invoices.ts
import 'server-only'
import { notFound } from 'next/navigation'
import { getUser } from '@/data/session'
import { db } from '@/lib/db'

export async function getInvoice(id: string) {
  const user = await getUser()
  const invoice = await db.invoice.find(id)

  // Same answer for "missing" and "not yours"
  if (!invoice || invoice.ownerId !== user.id) notFound()

  return { id: invoice.id, total: invoice.total }
}
```

## Validated Form {#forms}
Never trust `FormData`. Parse it, then return field errors as data.

### Action with Zod
```ts app/signup/actions.ts
'use server'

import { z } from 'zod'
import { createAccount } from '@/lib/accounts'

const Signup = z.object({
  email: z.email('That isn’t an email address.'),
  password: z.string().min(12, 'Use at least 12 characters.'),
})

export type SignupState = {
  errors?: { email?: string[]; password?: string[] }
  done?: boolean
}

export async function signup(
  _prev: SignupState,
  formData: FormData
): Promise<SignupState> {
  const parsed = Signup.safeParse(Object.fromEntries(formData))
  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors }
  }

  await createAccount(parsed.data)
  return { done: true }
}
```

### Show the errors
```tsx app/signup/form.tsx
'use client'

import { useActionState } from 'react'
import { signup, type SignupState } from './actions'

const initial: SignupState = {}

export function SignupForm() {
  const [state, action, pending] = useActionState(signup, initial)
  if (state.done) return <p>Check your inbox.</p>

  return (
    <form action={action} noValidate>
      <label htmlFor="email">Email</label>
      <input id="email" name="email" type="email" aria-describedby="email-error" />
      <p id="email-error" aria-live="polite">{state.errors?.email?.[0]}</p>

      <label htmlFor="password">Password</label>
      <input id="password" name="password" type="password"
        aria-describedby="password-error" />
      <p id="password-error" aria-live="polite">{state.errors?.password?.[0]}</p>

      <button disabled={pending}>Create account</button>
    </form>
  )
}
```

## Modal With Its Own URL {#modal}
Click a photo and it opens over the feed. Refresh, and the same URL is a full page.

### The folders
::diagram modal-routes

### Layout with a slot
```tsx app/layout.tsx
export default function Layout({
  children,
  modal,
}: {
  children: React.ReactNode
  modal: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        {children}
        {modal}
      </body>
    </html>
  )
}
```

### Nothing to show by default
Without this file the build fails.

```tsx app/@modal/default.tsx
export default function Default() {
  return null
}
```

### Close it with Back
```tsx app/ui/modal.tsx
'use client'

import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'

export function Modal({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    dialog.current?.showModal()
  }, [])

  return (
    <dialog ref={dialog} onClose={() => router.back()}>
      <button onClick={() => dialog.current?.close()}>Close</button>
      {children}
    </dialog>
  )
}
```

## Signed Webhook {#webhook}
Read the raw text first. Once you've parsed the JSON, the signature won't match.

### Verify, then act
```ts app/api/webhook/route.ts
import { createHmac, timingSafeEqual } from 'node:crypto'
import { revalidateTag } from 'next/cache'

function isValid(body: string, signature: string) {
  const expected = createHmac('sha256', process.env.WEBHOOK_SECRET!)
    .update(body)
    .digest()
  const given = Buffer.from(signature, 'hex')
  return given.length === expected.length && timingSafeEqual(given, expected)
}

export async function POST(request: Request) {
  const body = await request.text()
  const signature = request.headers.get('x-signature') ?? ''
  if (!isValid(body, signature)) {
    return new Response('Bad signature', { status: 401 })
  }

  const event = JSON.parse(body)
  if (event.type === 'product.updated') revalidateTag('products', 'max')
  return new Response(null, { status: 204 })
}
```

## Share Image Per Page {#og}
Next.js turns this into a PNG and adds the tags for you. Flexbox works, grid doesn't.

### opengraph-image.tsx
```tsx app/blog/[slug]/opengraph-image.tsx
import { ImageResponse } from 'next/og'
import { getPost } from '@/lib/posts'

export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const post = await getPost(slug)

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'flex-end',
        padding: 80,
        fontSize: 88,
        color: 'white',
        background: 'black',
      }}
    >
      {post.title}
    </div>,
    size
  )
}
```

## Languages in the URL {#i18n}
Put the language above the root layout and any Server Component can read it, with no prop drilling.

### Root params
```tsx app/[lang]/layout.tsx
import { lang } from 'next/root-params'

export function generateStaticParams() {
  return [{ lang: 'en' }, { lang: 'fr' }]
}

export default async function RootLayout({ children }: LayoutProps<'/[lang]'>) {
  return (
    <html lang={await lang()}>
      <body>{children}</body>
    </html>
  )
}
```

### Use it anywhere on the server
Works inside `'use cache'` too. It doesn't work in Client Components, Server Actions or Route Handlers.

```ts lib/dictionary.ts
import { lang } from 'next/root-params'

const load = {
  en: () => import('@/locales/en.json'),
  fr: () => import('@/locales/fr.json'),
}

export async function getDictionary() {
  const language = await lang()
  return load[language === 'fr' ? 'fr' : 'en']()
}
```

## Ship It Yourself {#docker}
Vercel needs no config. For your own box, `standalone` traces only the files the server needs.

### Turn it on
```ts next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = { output: 'standalone' }

export default nextConfig
```

### Dockerfile
```docker Dockerfile
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node
EXPOSE 3000
CMD ["node", "server.js"]
```

### Running more than one copy
| Share this | Or this happens |
| --- | --- |
| The same build output | Assets 404 halfway through a deploy |
| `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY`, set at build time | "Failed to find Server Action" |
| A cache handler with shared storage | Each copy serves its own version of the page |
| A reverse proxy in front, with buffering off | Streaming arrives all at once |

## Test Instant Navigation {#testing}
This fails when someone's refactor makes a click wait for the server.

### Playwright helper
```ts e2e/shop.spec.ts
import { expect, test } from '@playwright/test'
import { instant } from '@next/playwright'

test('product page opens instantly', async ({ page }) => {
  await page.goto('/shop')

  // Inside instant(), only prefetched UI is allowed to show
  await instant(page, async () => {
    await page.click('a[href="/shop/hat"]')
    await expect(page.locator('h1')).toHaveText('Hat')
    await expect(page.getByText('Checking stock…')).toBeVisible()
  })

  await expect(page.getByText('12 in stock')).toBeVisible()
})
```
