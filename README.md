# Muhammad Abdullah, portfolio

My portfolio is a small 3D town. The glass tower is ImagineArt, where I work, and every other building is one of my projects. Scroll to walk through it.

**Live:** [abdullahrauf.dev](https://abdullahrauf.dev)

[![The town by day](docs/readme/day.jpg)](https://abdullahrauf.dev)

| At night | At a project |
| --- | --- |
| ![The town at night, with lit windows](docs/readme/night.jpg) | ![The Jarvis 2.0 building with its card on the left](docs/readme/project.jpg) |

## What's on it

- **Projects**: 12 projects, each with a building and a card. On a laptop the building stands in the middle and the card stays still on the left while you read. On a phone the building is above the card, and on a phone held sideways it is next to it. A card that is too tall for the screen scrolls inside. Each project also has its own page at `/projects/<slug>`.
- **Day and night**: the sky follows the visitor's clock, with a sunset in between. A button switches it, and the browser remembers the choice on every page.
- **Experience, awards and tools**: more stops on the same walk. `/projects`, `/experience`, `/tools` and `/awards` open the home page at that part.
- **GitHub contributions**: the last year, planted as a field. Each plant is one day, and taller plants mean more contributions. A sign in the field shows my best streak, worked out from the same data.
- **Flood slider**: on the Khabardar card. It raises the river and shows which buildings are in danger. It is a toy, not a forecast.
- **Ask me**: an AI chat that only answers questions about me and my work.
- **Contact**: email, LinkedIn, GitHub and my CV.
- **Link previews**: sharing the site or any project shows a picture card with the right title.

Browsers that can't show 3D get a plain page with the same words. If a visitor has asked their device for less motion, the camera jumps between stops instead of flying.

Scrolling is the browser's own. Only the camera is smoothed, never the page. Links, the menu and taps on buildings jump to a stop and change the address, so back and forward work.

## Projects

| Project | What it is | Links |
| --- | --- | --- |
| **Khabardar** | Flood warnings for your house, not your district. 1st of 101 teams, Capital Youth Expo | [Live](https://khabardar-pk.vercel.app), [Demo](https://www.youtube.com/watch?v=EtIw-AQXu_k), [Code](https://github.com/miawab/sailaab) |
| **Jarvis 2.0** | Fully offline AI voice assistant with tool calling, face unlock and a Next.js HUD | [Code](https://github.com/abdullahrauf245-hue/Jarvis-myversion) |
| **Body Band** | Music from your heartbeat and breath, read through a webcam | [Live](https://bodyband.vercel.app), [Code](https://github.com/abdullahrauf245-hue/BODY-BAND) |
| **IntruX** | AI home intrusion detection: YOLOv8 on camera feeds with an operator dashboard | [Code](https://github.com/abdullahrauf245-hue/Zemt-Intrux) |
| **Heist** | A stealth game in C++: take the gold and get out before five guards catch you. Built with classmates | [Play](https://abdullahrauf245-hue.itch.io/heist) |
| **InternPulse** | Reviews of internships at NSTP companies and SEECS labs, with filters, company pages and a 3-step review form | [Live](https://intern-rating-portal.vercel.app), [Code](https://github.com/abdullahrauf245-hue/Intern-portal) |
| **WhatsApp Scheduler** | Self-hosted app that sends WhatsApp messages at a set time, once or on repeat, with templates and contacts | [Code](https://github.com/abdullahrauf245-hue/Whatsapp-Message-Scheduler-) |
| **Muslim Traders** | Website for a PTC distributorship in Chakwal | [Live](https://muslim-traders.vercel.app), [Code](https://github.com/abdullahrauf245-hue/muslim-traders-2) |
| **NUST Pulse** | Events and society discovery platform for NUST students | [Live](https://nust-pulse.vercel.app), [Code](https://github.com/abdullahrauf245-hue/Nust-society-and-portal-system-web-page) |
| **NUST Cafe Menu** | Search, filter and sort the menus of every NUST cafe in one place | [Live](https://nustcafe.vercel.app), [Code](https://github.com/ArqamWaheed/nustcafe) |
| **StudySnap** | Flashcards with spaced repetition that run offline in the browser, no account needed | [Live](https://study-snap1.vercel.app), [Code](https://github.com/abdullahrauf245-hue/Dev-weekend-assignment) |
| **Kidney Transplant DBMS** | Donor and patient records on a 16-table database | [Live](https://kidneymanagement.vercel.app), [Code](https://github.com/abdullahrauf245-hue/DBS-SEM2) |

## Built with

- **Site**: React 19, TypeScript, Vite, Tailwind CSS 4, and wouter for routing, in a pnpm workspace
- **Town**: three.js 0.159, with every building modelled in code. It loads after the words, so the page can be read right away.
- **Chat**: a Vercel function (`api/chat.ts`) that uses free models through OpenRouter
- **Contributions**: [github-contributions-api](https://github.com/grubersjoe/github-contributions-api)
- **Font**: Gabarito, served from the site itself
- **Hosting**: Vercel, which puts every push to `main` live

## Folders

```text
artifacts/portfolio/
├── index.html              page head: title, description, icons and link-preview tags
├── api/chat.ts             the "Ask me" chat: its rules, its checks and the AI call
├── public/
│   ├── og/                 link-preview pictures (site.jpg and one per project)
│   ├── work/               project screenshots (work/large has the bigger copies)
│   ├── icons/              tool icons
│   ├── favicon.svg         tab icon (also favicon.ico and apple-touch-icon.png)
│   └── Muhammad_Abdullah_CV.pdf
├── scripts/
│   ├── chat-check.mjs      asks a running site's chat 15 test questions
│   ├── og-images.mjs       draws the pictures in public/og
│   └── og-town.jpg         background of the site's link-preview picture
├── src/
│   ├── App.tsx             which address opens what
│   ├── pages/              home, project page and not found
│   ├── site/data.ts        all the content: projects, jobs, tools, awards, links
│   ├── site/contributions.ts  loads the GitHub contributions
│   └── town/
│       ├── Town.tsx        the home page
│       ├── Chat.tsx        the "Ask me" window
│       ├── daylight.ts     day, sunset or night, from the clock or the saved choice
│       ├── colors.ts       one colour per project
│       ├── theme.css       colours and shared parts
│       ├── town.css        home page styles, including phones
│       ├── pages.css       styles for the project pages and not found
│       └── 3d/
│           ├── scene.ts      camera, scrolling, light and the river
│           ├── path.ts       the one smooth line the camera follows, and how long each section is
│           ├── buildings.ts  one building per project
│           ├── scenery.ts    ground, sky, trees and the field
│           ├── land.ts       shape of the ground and where buildings stand
│           └── kit.ts        shared parts for the models
├── vite.config.ts          build, including the per-project pages and 404.html
└── vercel.json             clean URLs and the old section links
docs/readme/                pictures in this README
```

## Run it

You need Node.js 24 or later and pnpm.

```bash
pnpm install
pnpm --filter @workspace/portfolio run dev   # dev server on http://localhost:5173
pnpm run typecheck
pnpm run build                               # output in artifacts/portfolio/dist/public
```

The site installs on Windows and Linux. `pnpm-workspace.yaml` leaves out the Mac builds of Vite's tools, so on a Mac remove the `darwin` lines under `overrides` first.

The chat needs an OpenRouter key. Put `OPENROUTER_API_KEY=...` in `artifacts/portfolio/.env` for local use (git ignores it), and in Vercel's environment variables for the live site. Without it the rest of the site works and the chat says it is not set up yet.

## How the chat stays on topic

1. The model first has to sort each message as on or off topic. Off topic gets a fixed "I only answer questions about Abdullah" reply.
2. The server then checks the answer itself. Every sentence has to be made mostly of words from `data.ts`, with no code and no links that are not on the site.
3. It keeps answers to 3 sentences and adds links to the pages of the projects they name. Only projects with `ai: true` in `data.ts` count as AI projects.
4. Each visitor gets about 15 questions every 10 minutes.

After changing the rules, test them against a running site:

```bash
node artifacts/portfolio/scripts/chat-check.mjs https://abdullahrauf.dev
```

This uses 15 questions of the free OpenRouter allowance. When that runs out, the chat tells visitors that the AI models are busy.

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
- `cleanUrls` in `vercel.json` serves that file at `/projects/<slug>`. `/projects`, `/experience` and the other section links open the home page. Every other address gets `404.html` with a real 404 status, and search engines are told to skip it. A new section link has to be added in both `src/App.tsx` and `vercel.json`.

To check a preview after deploying, paste the link into [LinkedIn's Post Inspector](https://www.linkedin.com/post-inspector/). This also makes LinkedIn drop the preview it saved before.
