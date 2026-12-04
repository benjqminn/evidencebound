# Deploy Studio to GitHub Pages

The public site is [EvidenceBound Research Studio](https://benjqminn.github.io/evidencebound/). It serves the static Studio build over HTTPS.

## Verify the build locally

From the public repository, use Node.js 24.22.1 and the committed lockfile.

```sh
cd studio
npm ci --no-audit --no-fund
npm run build
npm run preview
```

Vite resolves assets relative to the site root and Studio uses hash routes. The build includes the production Content Security Policy. For a project-path check, serve the production files at `/evidencebound/` over loopback and open a route such as `/evidencebound/#/claims` directly.

## Configure and publish

1. In **Settings → Pages → Build and deployment**, set **Source** to **GitHub Actions**. Use the default GitHub Pages domain and ensure **Enforce HTTPS** is on.
2. In **Actions**, open **Deploy Studio to GitHub Pages**. Choose **Run workflow**, select **main**, and start the run. This workflow deploys only from a manual dispatch on `main`. The validation workflow does not publish.
3. Open the completed run. The build summary records the source commit, artifact ID and file SHA-256 checksums. The deploy job shows the public URL. Record the run URL, source commit, and `github-pages` artifact ID together.
4. Verify the site over HTTPS on desktop and mobile. Open Overview, Findings, Evidence Explorer, Claim Inspector, and the guided investigation. Open a direct hash link, fetch the methods page, download a synthetic case, and verify both DOI links. Check for missing assets, console errors and unexpected external requests during navigation.

The workflow uses a pinned Node.js version and Actions revisions. It removes the build-only `studio/dist/.vite` metadata and checks the exact list of publication files. It copies the approved repository license notices into the artifact alongside the existing third-party notices. The deployment contains only `studio/dist` after these checks.

## Roll back

To restore a prior verified Studio version, open its successful deployment run and choose **Re-run all jobs**. This rebuilds from that run’s original source commit. Compare the new file checksums with the previous run before treating the rollback as verified. Run the same HTTPS smoke checks on the restored site. The deployment artifact is retained for seven days.

For the first deployment, or if no prior version can be restored, use **Settings → Pages → Unpublish site** to take it offline. To deploy a corrected version, dispatch the workflow on the verified `main` commit.
