# Michael Ekanem portfolio

A single-page portfolio built with React, TypeScript, Vite and Tailwind CSS.

```sh
npm install
npm run dev     # http://localhost:8080
npm run build   # output in dist/
```

All text, projects and links are in `src/data/portfolio.ts`. To add a project, put a
screenshot in `src/assets/work/` and add an entry to `projects`.

The hero animation is in `src/lib/network.ts`. The logo is a 20-frame sprite,
`src/assets/logo-sprite.webp`.

## Deployment

Every push to `main` is checked, built and deployed to https://ekanem.online by
`.github/workflows/deploy.yml`. It needs a `CLOUDFLARE_API_TOKEN` repository secret
with the Cloudflare Pages Edit permission.
