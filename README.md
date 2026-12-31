# Muhammad Abdullah, portfolio

My portfolio site: projects, experience, tools, awards and a way to reach me.

**Live:** [devbyabdullah.vercel.app](https://devbyabdullah.vercel.app)

[![Link preview of the site](artifacts/portfolio/public/og/site.jpg)](https://devbyabdullah.vercel.app)

## What's on it

The home page is a small 3D town by a river. The glass tower is ImagineArt, where I work. The other buildings are my projects. Scrolling walks you through the town.

- **Projects**: every project has a building and a card. Each one also has its own page (`/projects/<slug>`) with what it does, what I did on it, the stack, and links to the live site, demo and code.
- **Experience, tools and awards**: further stops on the same walk. `/projects`, `/experience`, `/tools` and `/awards` open the home page at that part.
- **GitHub contributions**: the last year, planted as a field. Each plant is one day, and taller plants mean more contributions.
- **Flood slider**: raises the river and shows which buildings are in danger. It is a toy, not a forecast.
- **Day and night**: the sky follows the visitor's clock. A button switches between day and night.
- **Ask me**: a chat that answers questions about me from the content in `data.ts` and refuses everything else. The rules are in `api/chat.ts`, and `node artifacts/portfolio/scripts/chat-check.mjs <site url>` tests them.
- **Contact**: email, LinkedIn and my CV. There is no message form.
- **Link previews**: sharing the site or any project on LinkedIn, WhatsApp or X shows a picture card with the right title (see below).

## Built with

React 19, Vite, TypeScript and wouter for routing, in a pnpm workspace. The town is drawn with three.js 0.159. The font is Gabarito. The chat runs in `api/chat.ts` and uses free models through OpenRouter. Hosted on Vercel, which deploys every push to `main`.

## Folders

```text
artifacts/portfolio/
├── index.html              page head: title, description and link-preview tags
├── api/chat.ts             answers the "Ask me" chat
├── public/
│   ├── og/                 link-preview pictures (site.jpg and one per project)
│   ├── work/               project screenshots (work/large has the bigger copies)
│   ├── icons/              tool icons
│   ├── me.webp             my photo
│   └── Muhammad_Abdullah_CV.pdf
├── scripts/
│   ├── og-images.mjs       draws the pictures in public/og
│   └── og-town.jpg         background of the site's link-preview picture
├── src/
│   ├── App.tsx             which address opens what
│   ├── pages/              home, project page and not found
│   ├── site/data.ts        all the content: projects, jobs, tools, awards, links
│   ├── site/contributions.ts  loads the GitHub contributions
│   └── town/
│       ├── Town.tsx        the home page
│       ├── Chat.tsx        the "Ask me" chat
│       ├── daylight.ts     day or night, from the visitor's clock
│       ├── colors.ts       one colour per project
│       ├── theme.css       colours and shared parts
│       ├── town.css        home page styles
│       ├── pages.css       styles for the other pages
│       └── 3d/
│           ├── scene.ts      camera, light and the river
│           ├── buildings.ts  one building per project
│           ├── scenery.ts    ground, sky, trees and the field
│           ├── land.ts       shape of the ground and where buildings stand
│           └── kit.ts        shared parts for the models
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

The chat needs an OpenRouter key. Put `OPENROUTER_API_KEY=...` in `artifacts/portfolio/.env` for local use (git ignores it), and in Vercel's environment variables for the live site. Without it the rest of the site works and the chat says it is not set up yet.

## Adding or changing a project

1. Edit its entry in `PROJECTS` in `artifacts/portfolio/src/site/data.ts`. The comment above the `Project` type explains each field.
2. For a screenshot, put `<img>.webp` in `public/work` and a bigger copy in `public/work/large`, and set `img` to that name.
3. A new project also needs a building. Use its slug as the key in each place, all in `artifacts/portfolio/src/town`:
   - a spot in `PAD` in `3d/land.ts`
   - a camera direction in `DIR` in `3d/scenery.ts`
   - a building in `3d/buildings.ts`
   - a colour in `COLOR` in `colors.ts`
4. Redraw the link-preview pictures (needs Google Chrome and Python with Pillow):

   ```bash
   cd artifacts/portfolio && node scripts/og-images.mjs
   ```

5. Commit and push to `main`.

## How link previews work

LinkedIn, WhatsApp and X read a page's HTML without running its JavaScript, so a single-page app would show the same preview for every link. To avoid that:

- `index.html` has the site's preview tags (title, description and `og/site.jpg`).
- When the site is built, the `projectPages` step in `vite.config.ts` writes `projects/<slug>.html` for each project: a copy of `index.html` with that project's title, one-line description and `og/<slug>.jpg`.
- `cleanUrls` in `vercel.json` serves that file at `/projects/<slug>`. Any other path falls back to the app.

To check a preview after deploying, paste the link into [LinkedIn's Post Inspector](https://www.linkedin.com/post-inspector/). This also makes LinkedIn drop the preview it saved before.
