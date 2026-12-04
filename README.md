# Muhammad Abdullah, portfolio

My portfolio site: projects, experience, tools, awards and a way to reach me.

**Live:** [devbyabdullah.vercel.app](https://devbyabdullah.vercel.app)

[![Link preview of the site](artifacts/portfolio/public/og/site.jpg)](https://devbyabdullah.vercel.app)

## What's on it

- **Home**: a short intro, then the top few projects, jobs, tools and awards, and my GitHub contribution graph for the last year.
- **Projects** (`/projects`): a sideways row of featured projects, then the full list. Each project has its own page (`/projects/<name>`) with what it does, what I did on it, the stack, and links to the live site, demo and code.
- **Experience**, **Tools** and **Awards** pages.
- **Contact**: email, LinkedIn and my CV, plus a message form that opens in a popup and sends through EmailJS.
- **Link previews**: sharing the site or any project on LinkedIn, WhatsApp or X shows a picture card with the right title (see below).

## Built with

React 19, Vite, TypeScript, Tailwind CSS and wouter for routing, in a pnpm workspace. Hosted on Vercel, which deploys every push to `main`.

## Folders

```text
artifacts/portfolio/
├── index.html              page head: title, description and link-preview tags
├── public/
│   ├── og/                 link-preview pictures (site.jpg and one per project)
│   ├── work/               project screenshots (work/large has the bigger copies)
│   ├── icons/              tool icons
│   ├── me.webp             my photo
│   └── Muhammad_Abdullah_CV.pdf
├── scripts/og-images.mjs   draws the pictures in public/og
├── src/
│   ├── site/data.ts        all the content: projects, jobs, tools, awards, links
│   ├── site/ui.tsx         layout and the sections of each page
│   ├── site/showcase.tsx   the featured row on /projects
│   ├── pages/              one file per page
│   └── folio.css           the site's styles
├── vite.config.ts          build, including the per-project pages
└── vercel.json             clean URLs and the fallback to the app
```

## Run it

You need Node.js 24 or later and pnpm.

```bash
pnpm install
pnpm --filter @workspace/portfolio run dev   # dev server on http://localhost:5173
pnpm run typecheck
pnpm run build                               # output in artifacts/portfolio/dist/public
```

## Adding or changing a project

1. Edit its entry in `PROJECTS` in `artifacts/portfolio/src/site/data.ts`. The comment above the `Project` type explains each field.
2. For a screenshot, put `<img>.webp` in `public/work` and a bigger copy in `public/work/large`, and set `img` to that name. Set `featured: true` to show it in the row at the top of `/projects`.
3. Redraw the link-preview pictures (needs Google Chrome and Python with Pillow):

   ```bash
   cd artifacts/portfolio && node scripts/og-images.mjs
   ```

4. Commit and push to `main`.

## How link previews work

LinkedIn, WhatsApp and X read a page's HTML without running its JavaScript, so a single-page app would show the same preview for every link. To avoid that:

- `index.html` has the site's preview tags (title, description and `og/site.jpg`).
- When the site is built, the `projectPages` step in `vite.config.ts` writes `projects/<slug>.html` for each project: a copy of `index.html` with that project's title, one-line description and `og/<slug>.jpg`.
- `cleanUrls` in `vercel.json` serves that file at `/projects/<slug>`. Any other path falls back to the app.

To check a preview after deploying, paste the link into [LinkedIn's Post Inspector](https://www.linkedin.com/post-inspector/). This also makes LinkedIn drop the preview it saved before.
