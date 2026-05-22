# `@vercel/toolbar` local proxy fails with `vercel link --repo` repo.json shape

Reproduces [vercel/vercel#15286](https://github.com/vercel/vercel/issues/15286).

## Summary

When `.vercel/repo.json` has `orgId` only inside `projects[]` (the shape produced by `vercel link --repo` in current Vercel CLI), `@vercel/toolbar`'s Next.js plugin resolves `ownerId` to `undefined` and never registers the local dev proxy. Requests to `/.well-known/vercel-toolbar/*` (e.g. `/branch`, `/microfrontend-config`) fall through to Next.js routing and return the Next 404 HTML page.

Adding a top-level `orgId` to `repo.json` (sibling to `remoteName` and `projects`) restores the proxy.

A CLI-side fix is proposed in [vercel/vercel#15329](https://github.com/vercel/vercel/pull/15329) but is still Open as of May 2026 with the maintainer asking for it to be fixed in `@vercel/toolbar` instead.

## Versions

- `next` `16.2.6`
- `@vercel/toolbar` `0.2.6`
- Node 22

## Repro layout

```
toolbar-repo-json-repro/
├── .vercel/
│   └── repo.json                ← committed; controls the repro
└── packages/
    └── web-app/                 ← Next.js app, run dev from here
        ├── next.config.ts       ← wraps with createWithVercelToolbar
        ├── app/layout.tsx       ← mounts <VercelToolbar /> in dev
        └── app/page.tsx
```

## Repro steps

```bash
npm install
cd packages/web-app
VERCEL_TOOLBAR_DEBUG=1 npm run dev
```

In a second terminal:

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/.well-known/vercel-toolbar/branch
```

### Broken shape (current state — bug reproduces)

`.vercel/repo.json`:

```json
{
  "remoteName": "origin",
  "projects": [
    {
      "id": "prj_...",
      "name": "...",
      "directory": "packages/web-app",
      "orgId": "team_..."
    }
  ]
}
```

Expected observations:

- `next dev` logs show `[vercel-toolbar]` resolving `ownerId` to `undefined`, or no project info found.
- `curl /.well-known/vercel-toolbar/branch` returns `404` with Next.js's `<html id="__next_error__">` 404 page.

### Fixed shape (workaround)

Add a top-level `orgId` to `.vercel/repo.json`:

```json
{
  "remoteName": "origin",
  "orgId": "team_...",
  "projects": [
    {
      "id": "prj_...",
      "name": "...",
      "directory": "packages/web-app",
      "orgId": "team_..."
    }
  ]
}
```

Restart `next dev`. Expected observations:

- `[vercel-toolbar]` resolves `ownerId` to the team ID.
- `/.well-known/vercel-toolbar/branch` is now proxied (response signature differs from the Next.js 404 HTML — may 401/403/4xx upstream if the IDs aren't real, but is unambiguously not the Next 404 page).

## Why this matters

Customers running a monorepo who used `vercel link --repo` to link from a workspace package will see:

- Repeated 404s on `/.well-known/vercel-toolbar/branch` and `/.well-known/vercel-toolbar/microfrontend-config` in local dev.
- Local branch detection broken in the toolbar (no branch-targeted flag overrides locally).
- The toolbar UI loads (script injection still works) but its local features are degraded.

## Deploying to Vercel

This repo is structured as an npm workspaces monorepo. To deploy `packages/web-app` to Vercel:

1. Push to GitHub.
2. On Vercel, import the repo.
3. Set **Root Directory** to `packages/web-app`.
4. Vercel auto-detects Next.js. Default build/install commands work.

Note: once you run `vercel link` against the deployed project, the `.vercel/repo.json` will be overwritten with real IDs. The bug applies equally to real and fake IDs — what matters is the shape (presence/absence of top-level `orgId`).

## References

- Issue: <https://github.com/vercel/vercel/issues/15286>
- CLI fix PR (Open, not merged): <https://github.com/vercel/vercel/pull/15329>
- Local toolbar docs: <https://vercel.com/docs/vercel-toolbar/in-production-and-localhost/add-to-localhost>
- Internal Linear: SURF-3196, SURF-4059
