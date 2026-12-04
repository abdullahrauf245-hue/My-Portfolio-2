/* Draws the link-preview pictures in public/og: site.jpg for the site and one per project.
   LinkedIn, WhatsApp and others show these when someone pastes a link (see og:image in index.html
   and the projectPages plugin in vite.config.ts).

   Run it again after changing a project's name, line or screenshot:
     node scripts/og-images.mjs
   It needs Google Chrome (google-chrome on the PATH, or set CHROME) and Python with Pillow. */
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { PROJECTS, SITE_HOST } from "../src/site/data.ts";

const root = path.resolve(import.meta.dirname, "..");
const out = path.join(root, "public/og");
const chrome = process.env.CHROME || "google-chrome";
const file = (p) => pathToFileURL(path.join(root, "public", p)).href;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const page = (body) => `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600&display=block" rel="stylesheet">
<style>
  * { box-sizing: border-box; margin: 0; }
  html, body { width: 1200px; height: 630px; overflow: hidden; }
  body { background: #151312; color: #fff; font-family: Poppins, sans-serif; position: relative; }
  .glow { position: absolute; width: 700px; height: 700px; border-radius: 50%; left: -260px; bottom: -420px;
          background: radial-gradient(circle, rgba(244,108,56,0.22), rgba(244,108,56,0) 65%); }
  .text { position: absolute; left: 72px; top: 64px; bottom: 60px; display: flex; flex-direction: column; }
  .label { font-size: 20px; color: #998f8f; letter-spacing: 0.02em; }
  .label b { color: #f46c38; font-weight: 500; }
  h1 { font-size: 64px; line-height: 1.08; font-weight: 600; letter-spacing: -0.02em; }
  h1 .dim { color: #998f8f; display: block; }
  .lead { font-size: 25px; line-height: 1.45; color: #c9c6cf; }
  .foot { margin-top: auto; display: flex; gap: 14px; align-items: center; font-size: 20px; color: #998f8f; }
  .pill { border-radius: 999px; padding: 8px 20px; font-size: 20px; font-weight: 500; border: 1.5px solid rgba(182,180,189,0.28); color: #e9e7ee; }
  .pill--orange { border-color: rgba(244,108,56,0.6); color: #f46c38; }
  .pill--lime { border-color: rgba(197,255,65,0.5); color: #c5ff41; }
</style></head><body><div class="glow"></div>${body}</body></html>`;

function siteCard() {
  return page(`
  <img src="${file("me.webp")}" style="position:absolute; right:56px; top:48px; width:428px; height:534px; object-fit:cover; object-position:50% 18%; border-radius:28px;">
  <div class="text" style="width:600px">
    <p class="label"><b>●</b>&nbsp; ${SITE_HOST}</p>
    <h1 style="margin-top:40px; font-size:58px">Muhammad Abdullah<span class="dim">AI &amp; Web Developer</span></h1>
    <p class="lead" style="margin-top:22px; font-size:24px">Data Science student at NUST Islamabad. I build offline voice assistants, house-level flood warnings and web platforms.</p>
    <div class="foot">
      <span class="pill pill--orange">#1 of 101 teams</span>
      <span class="pill">2 internships</span>
      <span class="pill pill--lime">${PROJECTS.length} projects</span>
    </div>
  </div>`);
}

function projectCard(p) {
  const shot = p.img
    ? `<img src="${file(`work/large/${p.img}.webp`)}" style="position:absolute; left:640px; top:121px; width:620px; height:388px; object-fit:cover; object-position:top; border-radius:18px; border:1.5px solid rgba(182,180,189,0.25); box-shadow:0 30px 80px rgba(0,0,0,0.55);">`
    : `<div style="position:absolute; left:640px; top:121px; width:500px; display:flex; flex-wrap:wrap; gap:14px; align-content:center; height:388px;">
         ${p.stack.map((s) => `<span class="pill" style="font-size:24px; padding:10px 24px">${esc(s)}</span>`).join("")}
       </div>`;
  const tags = [
    p.award && `<span class="pill pill--orange">${esc(p.award)}</span>`,
    !p.award && p.team && `<span class="pill">Team project</span>`,
    !p.award && p.course && `<span class="pill">${esc(p.course)}</span>`,
  ].filter(Boolean).join("");
  return page(`${shot}
  <div class="text" style="width:530px">
    <p class="label"><b>●</b>&nbsp; Muhammad Abdullah · Projects</p>
    <h1 style="margin-top:44px; font-size:${p.name.length > 16 ? 50 : 60}px">${esc(p.name)}<span class="dim">${esc(p.kind)}</span></h1>
    <p class="lead" style="margin-top:22px; font-size:23px; display:-webkit-box; -webkit-line-clamp:4; -webkit-box-orient:vertical; overflow:hidden">${esc(p.sub)}</p>
    <div class="foot">${tags || `<span>${SITE_HOST}</span>`}</div>
  </div>`);
}

const cards = [["site", siteCard()], ...PROJECTS.map((p) => [p.slug, projectCard(p)])];
const work = mkdtempSync(path.join(tmpdir(), "og-"));
mkdirSync(out, { recursive: true });
try {
  for (const [name, html] of cards) {
    const src = path.join(work, `${name}.html`);
    const png = path.join(work, `${name}.png`);
    writeFileSync(src, html);
    execFileSync(chrome, [
      "--headless", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files",
      `--user-data-dir=${path.join(work, "profile")}`, "--window-size=1200,630",
      "--virtual-time-budget=8000", `--screenshot=${png}`, pathToFileURL(src).href,
    ], { stdio: "ignore" });
    execFileSync("python3", ["-I", "-c",
      "import sys; from PIL import Image; Image.open(sys.argv[1]).convert('RGB').save(sys.argv[2], quality=86, optimize=True, progressive=True)",
      png, path.join(out, `${name}.jpg`)]);
    console.log(`public/og/${name}.jpg`);
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}
