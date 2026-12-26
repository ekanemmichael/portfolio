# Michael Ekanem portfolio

A single-page portfolio built with React, TypeScript, Vite and Tailwind CSS.

```sh
npm install
npm run dev     # http://localhost:8080
npm run build   # output in dist/
```

All text, projects and links are in `src/data/portfolio.ts`. To add a project, put a
screenshot in `src/assets/work/` and add an entry to `projects`.

The animations are in `src/lib/`: the hero stream, the Pulse Earth globe, the Particle
Hands network and the pipelines. Hand tracking runs in a worker, so test it with `npm run build && npm run preview`. The logo is a 20-frame sprite,
`src/assets/logo-sprite.webp`.

## Deployment

Pushing `main` checks, builds and deploys the commit to https://ekanem.online through
`.githooks/pre-push`. Set up once per computer:

```sh
npm install
npx wrangler login
git config core.hooksPath .githooks
```

`npm run deploy` deploys the latest commit without pushing.
