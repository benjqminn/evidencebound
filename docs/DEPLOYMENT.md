# Deploy the static Studio build

Use Node.js 24 and the checked-in lockfile. Run `npm ci` and `npm run build` from [studio](../studio), then inspect the output with `npm run preview`. Serve the contents of `studio/dist` over HTTPS after approval. Exclude the build-only `.vite` directory. The hosting root needs the HTML, hashed assets, approved JSON, research resources and license notices. No server runtime or history rewrite is needed for the hash routes.

GitHub Pages with a manually uploaded GitHub Actions artifact is a suitable static host. Choose the host and configure it separately. Nothing in the included validation workflow publishes the site.

Cache hashed assets immutably. Revalidate HTML, JSON, the schema and research documents. Deploy the files as a complete version and retain the previous version for rollback. For a host that supports HTTP response headers, set a same-origin content policy, `frame-ancestors 'none'`, `X-Content-Type-Options: nosniff` and a restrictive referrer policy. The build includes a CSP meta tag for static hosting.

After an approved switch, check overview, direct hash routes, mobile navigation, the methods page and the synthetic download. Verify no external runtime requests. To roll back, restore the previous complete artifact and revalidate the unversioned resources.
