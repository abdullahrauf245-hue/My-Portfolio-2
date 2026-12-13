import { defineConfig, loadEnv, type Plugin, type ViteDevServer } from "vite";
import type { IncomingMessage, ServerResponse } from "http";
import { readFileSync, mkdirSync, writeFileSync } from "fs";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";
import { PROJECTS, SITE_URL } from "./src/site/data";

const rawPort = process.env.PORT || "5173";
const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

const basePath = process.env.BASE_PATH || "/";

/* LinkedIn, WhatsApp and other link previews read the page's HTML without running its JavaScript,
   so every page would show the homepage's title and picture. This writes projects/<slug>.html,
   a copy of index.html with that project's title, line and picture (public/og/<slug>.jpg).
   vercel.json's cleanUrls serves it at /projects/<slug>; the app then loads as usual. */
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
      const index = readFileSync(path.join(outDir, "index.html"), "utf8");
      mkdirSync(path.join(outDir, "projects"), { recursive: true });
      for (const p of PROJECTS) {
        const url = `${SITE_URL}/projects/${p.slug}`;
        const title = `${p.name} | Muhammad Abdullah`;
        const image = `${SITE_URL}/og/${p.slug}.jpg`;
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
        writeFileSync(path.join(outDir, "projects", `${p.slug}.html`), html);
      }
    },
  };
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
