# nextjs-server-actions-vs-route-handlers

Companion repository for the article at https://typescript.nicedx.com/nextjs-server-actions-vs-route-handlers/.

Two paths handle mutations in the Next.js App Router. Server Actions run form submissions with typed input, progressive enhancement, and built-in CSRF protection. Route Handlers expose HTTP verbs at a URL path, take raw bodies, and cache like any other Next.js response. Pick the wrong one and you either lose type safety or fight the framework. This repo walks through five commits: a shared Zod contract, a webhook Route Handler, a cacheable GET Route Handler, a Server Action with `useActionState`, and a decision helper you can drop into your own project to catch mismatched picks in code review.

## What this project demonstrates

1. A shared Zod contract that both mutation paths consume, so the input shape is defined in exactly one place.
2. A `POST /api/webhooks/stripe`-style Route Handler that reads the raw request body for signature verification, the exact case where Server Actions cannot help.
3. A cacheable `GET /api/search` Route Handler using `revalidate` and cache tags, another case Server Actions cannot cover because they only accept POST.
4. A Server Action for a contact form with `useActionState`, typed error return, and a `<form action={...}>` binding that works without JavaScript.
5. A small `pickMutationPath` decision helper covered by tests, showing the exact refactor trigger that signals you chose the wrong one.

## Tech stack

- TypeScript 5.6 (strict mode)
- Zod 3 for schema validation
- Bun 1.2 as test runner and package manager
- Next.js 15 (App Router) is the target framework the snippets ship into, but the tests here run pure TypeScript so you can step through without a full Next.js install

## Prerequisites

- Bun 1.2+ (`curl -fsSL https://bun.sh/install | bash`)
- Node 20+ optional, only if you want to wire the snippets into a real `next dev` server

## Quick start

```bash
git clone https://github.com/vytharion/nextjs-server-actions-vs-route-handlers.git
cd nextjs-server-actions-vs-route-handlers
bun install
bun test
```

Expected output: 8 tests pass across 3 files in under one second.

## Commit walkthrough

Step through the lessons chronologically. Each commit leaves the tree runnable — `bun test` passes at every commit past the first.

| Step | Commit | Description |
|---|---|---|
| 0 | [`f90bfe6`](https://github.com/vytharion/nextjs-server-actions-vs-route-handlers/commit/f90bfe6) | `init: project scaffold` — package.json, tsconfig, .gitignore, README |
| 1 | [`0ac3e8b`](https://github.com/vytharion/nextjs-server-actions-vs-route-handlers/commit/0ac3e8b) | `feat(schema): shared Zod contract for contact input` |
| 2 | [`8fd140b`](https://github.com/vytharion/nextjs-server-actions-vs-route-handlers/commit/8fd140b) | `feat(route): webhook POST with raw body signature check` |
| 3 | [`b5f79db`](https://github.com/vytharion/nextjs-server-actions-vs-route-handlers/commit/b5f79db) | `feat(route): cacheable GET with revalidate + tags` |
| 4 | [`d4badf8`](https://github.com/vytharion/nextjs-server-actions-vs-route-handlers/commit/d4badf8) | `feat(action): contact form Server Action with useActionState` |
| 5 | [`a15f297`](https://github.com/vytharion/nextjs-server-actions-vs-route-handlers/commit/a15f297) | `feat(decision): pickMutationPath helper + tests` |

To replay a specific step:

```bash
git checkout <step-sha>
bun test
```

## Repo layout

```
src/
  schema/       — shared Zod contracts consumed by both paths
  routes/       — Route Handler examples (webhook POST, cacheable GET)
  actions/      — Server Action examples (contact form)
  lib/          — decision helper + shared HMAC utility
tests/          — bun test suites covering schemas, decision helper, HMAC verifier
```

## License

MIT.
