import { defineConfig, loadEnv, type Plugin, type ViteDevServer } from "vite";
import type { IncomingMessage, ServerResponse } from "http";
import { readFileSync, mkdirSync, writeFileSync } from "fs";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";
import { AWARDS, EMAIL, GH, JOBS, LINKEDIN, PROJECTS, SITE_URL, TOOLS, type Project } from "./src/site/data";
import { HOME_NIGHT, PAGE_NIGHT, SKY_SCRIPT } from "./src/town/daylight";

const rawPort = process.env.PORT || "5173";
const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

const basePath = process.env.BASE_PATH || "/";

/* The sky's colour is set before the first paint (see daylight.ts). */
function skyScript(): Plugin {
  return { name: "sky-script", transformIndexHtml: () => [{ tag: "script", children: SKY_SCRIPT, injectTo: "head" }] };
}

/* LinkedIn, WhatsApp and other link previews read the page's HTML without running its JavaScript,
   so every page would show the homepage's title and picture. This writes projects/<slug>.html,
   a copy of index.html with that project's title, line and picture (public/og/<slug>.jpg).
   vercel.json's cleanUrls serves it at /projects/<slug>; the app then loads as usual.
   It also writes 404.html, which Vercel serves with status 404 for every address that does not exist. */
function projectPages(): Plugin {
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const set = (html: string, pattern: RegExp, value: string) => {
    if (!pattern.test(html)) throw new Error(`projectPages: index.html has no ${pattern}`);
    return html.replace(pattern, `$1${esc(value)}$2`);
  };
  const tag = (attr: string, key: string) => new RegExp(`(<meta ${attr}="${key}"\\s+content=")[^"]*(")`);
  return {
    name: "project-pages",
    apply: "build",
    closeBundle() {
      const outDir = path.resolve(import.meta.dirname, "dist/public");
      let index = readFileSync(path.join(outDir, "index.html"), "utf8");
      writeFileSync(path.join(outDir, "index.html"), withContent(index, homeLd(), homeHtml()));
      writeFileSync(path.join(outDir, "sitemap.xml"), sitemap());
      if (!index.includes(HOME_NIGHT)) throw new Error("projectPages: index.html has no sky script");
      index = index.replaceAll(HOME_NIGHT, PAGE_NIGHT); // these pages have their own night sky
      writeFileSync(path.join(outDir, "404.html"), notFoundHtml(set(set(index, /(<title>)[^<]*(<\/title>)/, "Not found | Muhammad Abdullah"), tag("name", "robots"), "noindex")));
      mkdirSync(path.join(outDir, "projects"), { recursive: true });
      for (const p of PROJECTS) {
        const url = `${SITE_URL}/projects/${p.slug}`;
        const title = `${p.name} | Muhammad Abdullah`;
        const image = `${SITE_URL}/og/${p.slug}.jpg?v=2`;
        let html = index;
        html = set(html, /(<title>)[^<]*(<\/title>)/, title);
        html = set(html, /(<link rel="canonical" href=")[^"]*(")/, url);
        html = set(html, tag("name", "description"), p.sub);
        html = set(html, tag("property", "og:url"), url);
        html = set(html, tag("property", "og:title"), title);
        html = set(html, tag("property", "og:description"), p.sub);
        html = set(html, tag("property", "og:image"), image);
        html = set(html, tag("property", "og:image:alt"), `${p.name}, ${p.kind}`);
        html = set(html, tag("name", "twitter:title"), title);
        html = set(html, tag("name", "twitter:description"), p.sub);
        html = set(html, tag("name", "twitter:image"), image);
        writeFileSync(path.join(outDir, "projects", `${p.slug}.html`), withContent(html, projectLd(p), projectHtml(p)));
      }
    },
  };
}

/* Search engines: every page's HTML also carries its text and links inside #root (React replaces
   them when it starts, so visitors see the app) and JSON-LD saying who the site is about and what
   each project is. Crawlers that don't run JavaScript then still see the content. */
const PERSON_ID = `${SITE_URL}/#person`;
const h = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const ld = (data: object) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;

function person() {
  return {
    "@type": "Person", "@id": PERSON_ID, name: "Muhammad Abdullah", url: `${SITE_URL}/`, image: `${SITE_URL}/me.webp`, email: `mailto:${EMAIL}`,
    jobTitle: "Product Intern", worksFor: { "@type": "Organization", name: "ImagineArt (Vyro)", url: "https://www.imagine.art" },
    alumniOf: [{ "@type": "CollegeOrUniversity", name: "National University of Sciences and Technology (NUST)", address: "Islamabad, Pakistan" }],
    address: { "@type": "PostalAddress", addressLocality: "Islamabad", addressCountry: "PK" },
    knowsAbout: ["Artificial intelligence", "Web development", "Data science", ...TOOLS.map((t) => t.name)],
    award: AWARDS.filter((a) => a.meta === "Hackathon" || a.meta === "District topper").map((a) => a.title),
    sameAs: [LINKEDIN, GH],
  };
}

function homeLd() {
  return ld({
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": `${SITE_URL}/#site`, url: `${SITE_URL}/`, name: "Muhammad Abdullah", inLanguage: "en", publisher: { "@id": PERSON_ID } },
      { "@type": "ProfilePage", "@id": `${SITE_URL}/#page`, url: `${SITE_URL}/`, name: "Muhammad Abdullah | AI and web developer", isPartOf: { "@id": `${SITE_URL}/#site` }, mainEntity: { "@id": PERSON_ID } },
      person(),
      { "@type": "ItemList", name: "Projects", itemListElement: PROJECTS.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}/projects/${p.slug}`, name: p.name })) },
    ],
  });
}

function projectLd(p: Project) {
  const url = `${SITE_URL}/projects/${p.slug}`;
  return ld({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork", "@id": `${url}#work`, url, name: p.name, headline: p.sub, description: p.about, genre: p.kind,
        image: `${SITE_URL}/og/${p.slug}.jpg?v=2`, keywords: p.stack.join(", "), author: { "@id": PERSON_ID, "@type": "Person", name: "Muhammad Abdullah", url: `${SITE_URL}/` },
        ...(p.award ? { award: p.award } : {}),
        sameAs: [p.live, p.repo].filter(Boolean),
      },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Muhammad Abdullah", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Projects", item: `${SITE_URL}/projects` },
        { "@type": "ListItem", position: 3, name: p.name, item: url },
      ] },
    ],
  });
}

const projectLinks = () => `<ul>${PROJECTS.map((p) => `<li><a href="/projects/${p.slug}">${h(p.name)}</a>: ${h(p.sub)}</li>`).join("")}</ul>`;

function homeHtml() {
  return `<main class="prerender"><h1>Muhammad Abdullah</h1>
<p>Product intern at ImagineArt. AI and web developer, BS Data Science at NUST Islamabad.</p>
<h2>Projects</h2>${projectLinks()}
<h2>Experience</h2><ul>${JOBS.map((j) => `<li><strong>${h(j.name)}</strong> (${h(j.date)}): ${h(j.sub)}</li>`).join("")}</ul>
<h2>Awards and education</h2><ul>${AWARDS.map((a) => `<li><strong>${h(a.title)}</strong> (${h(a.date)}): ${h(a.sub)}</li>`).join("")}</ul>
<h2>Tools</h2><p>${TOOLS.map((t) => h(t.name)).join(", ")}</p>
<h2>Contact</h2><p><a href="mailto:${EMAIL}">${EMAIL}</a> · <a href="${LINKEDIN}">LinkedIn</a> · <a href="${GH}">GitHub</a> · <a href="/Muhammad_Abdullah_CV.pdf">CV</a></p></main>`;
}

function projectHtml(p: Project) {
  return `<main class="prerender"><p><a href="/">Muhammad Abdullah</a> / <a href="/projects">Projects</a></p>
<h1>${h(p.name)}</h1><p>${h(p.sub)}</p>
${p.award ? `<p>${h(p.award)}</p>` : ""}<h2>About</h2><p>${h(p.about)}</p>
${p.role ? `<h2>My part</h2><p>${h(p.role)}</p>` : ""}
${p.points ? `<h2>What it does</h2><ul>${p.points.map((x) => `<li>${h(x)}</li>`).join("")}</ul>` : ""}
<h2>Built with</h2><p>${p.stack.map(h).join(", ")}</p>
<p>${[p.live && `<a href="${h(p.live)}">Live site</a>`, p.demo && `<a href="${h(p.demo)}">Demo</a>`, p.repo && `<a href="${h(p.repo)}">Code</a>`].filter(Boolean).join(" · ")}</p>
<h2>More projects</h2>${projectLinks()}</main>`;
}

/* The homepage's description, canonical link and preview tags don't belong on a page that does not exist. */
function notFoundHtml(html: string) {
  const bare = html.replace(/^\s*<!-- Link previews[\s\S]*?-->\n/m, "").replace(/^\s*<(link rel="canonical"|meta (name="(description|twitter:)|property="og:))[^>]*>\n/gm, "");
  return withContent(bare, "", `<main class="prerender"><h1>This page isn't in the town.</h1><p>Error 404. The link may be old or mistyped.</p><p><a href="/">Back to the town</a></p></main>`);
}

function withContent(html: string, json: string, body: string) {
  if (!html.includes('<div id="root"></div>')) throw new Error("projectPages: index.html has no empty #root");
  return html.replace("</head>", `  ${json}\n</head>`).replace('<div id="root"></div>', `<div id="root">${body}</div>`);
}

function sitemap() {
  const day = new Date().toISOString().slice(0, 10);
  const urls = [`${SITE_URL}/`, ...PROJECTS.map((p) => `${SITE_URL}/projects/${p.slug}`)];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc><lastmod>${day}</lastmod></url>`).join("\n")}\n</urlset>\n`;
}

/* On Vercel, api/chat.ts runs as a serverless function. Locally (vite dev and vite preview)
   this serves the same file at /api/chat, with OPENROUTER_API_KEY read from .env. */
function localApi(): Plugin {
  let load: ((file: string) => Promise<Record<string, unknown>>) | null = null;
  const handle = async (req: IncomingMessage, res: ServerResponse) => {
    const chunks: Buffer[] = [];
    for await (const c of req) chunks.push(c as Buffer);
    const mod = load ? await load("/api/chat.ts") : await import("./api/chat.ts");
    const fn = mod[req.method ?? "GET"] as ((r: Request) => Promise<Response>) | undefined;
    if (!fn) { res.statusCode = 405; res.end(); return; }
    const out = await fn(new Request("http://localhost/api/chat", {
      method: req.method, headers: req.headers as Record<string, string>, body: chunks.length ? Buffer.concat(chunks) : undefined,
    }));
    res.statusCode = out.status;
    out.headers.forEach((v, k) => res.setHeader(k, v));
    res.end(Buffer.from(await out.arrayBuffer()));
  };
  const use = (server: { middlewares: ViteDevServer["middlewares"] }) => {
    process.env.OPENROUTER_API_KEY ??= loadEnv("development", import.meta.dirname, "").OPENROUTER_API_KEY;
    server.middlewares.use("/api/chat", (req, res) => { handle(req, res).catch(() => { res.statusCode = 500; res.end(); }); });
  };
  return {
    name: "local-api",
    configureServer(server) { load = (f) => server.ssrLoadModule(f); use(server); },
    configurePreviewServer(server) { use(server); },
  };
}

export default defineConfig({
  base: basePath,
  plugins: [
    react(),
    tailwindcss(),
    runtimeErrorOverlay(),
    skyScript(),
    projectPages(),
    localApi(),
    ...(process.env.NODE_ENV !== "production" &&
    process.env.REPL_ID !== undefined
      ? [
          await import("@replit/vite-plugin-cartographer").then((m) =>
            m.cartographer({
              root: path.resolve(import.meta.dirname, ".."),
            }),
          ),
          await import("@replit/vite-plugin-dev-banner").then((m) =>
            m.devBanner(),
          ),
        ]
      : []),
  ] as any,
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
      "@assets": path.resolve(import.meta.dirname, "..", "..", "attached_assets"),
    },
    dedupe: ["react", "react-dom"],
  },
  root: path.resolve(import.meta.dirname),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
  },
  server: {
    port,
    strictPort: true,
    host: "0.0.0.0",
    allowedHosts: true,
    fs: {
      strict: true,
    },
  },
  preview: {
    port,
    host: "0.0.0.0",
    allowedHosts: true,
  },
});
