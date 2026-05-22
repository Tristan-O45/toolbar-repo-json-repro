export default function Page() {
  return (
    <main>
      <h1>@vercel/toolbar 0.2.6 — repo.json shape repro</h1>
      <p>
        This app reproduces{' '}
        <a href="https://github.com/vercel/vercel/issues/15286">
          vercel/vercel#15286
        </a>
        .
      </p>
      <p>
        When <code>.vercel/repo.json</code> has <code>orgId</code> only
        per-project (under <code>projects[]</code>) and not at the top level —
        as produced by <code>vercel link --repo</code> — the toolbar local proxy
        never registers and requests to{' '}
        <code>/.well-known/vercel-toolbar/*</code> fall through to Next.js and
        return the 404 page.
      </p>
      <p>
        Try fetching{' '}
        <a href="/.well-known/vercel-toolbar/branch">
          /.well-known/vercel-toolbar/branch
        </a>{' '}
        — broken shape returns the Next.js 404 HTML page; fixed shape (with
        top-level <code>orgId</code>) returns a different response from the
        registered proxy.
      </p>
      <p>See <code>README.md</code> for full reproduction steps.</p>
    </main>
  );
}
