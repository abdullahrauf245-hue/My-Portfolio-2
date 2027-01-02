/* Draws the link-preview pictures in public/og: site.jpg for the site and one per project.
   LinkedIn, WhatsApp and others show these when someone pastes a link (see og:image in index.html
   and the projectPages plugin in vite.config.ts).

   Apps keep the picture they saw first. After redrawing site.jpg, raise the ?v= number in index.html (for a project's picture: in vite.config.ts), so they fetch it again.

   Run it again after changing a project's name, line or screenshot:
     node scripts/og-images.mjs
   It needs Google Chrome (the Mac app, google-chrome on the PATH, or set CHROME) and Python with Pillow.
   The site card's background is scripts/og-town.jpg, a 1200x630 screenshot of the town with the page text hidden. */
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { PROJECTS, SITE_HOST } from "../src/site/data.ts";
import { COLOR } from "../src/town/colors.ts";

const root = path.resolve(import.meta.dirname, "..");
const out = path.join(root, "public/og");
const chrome = process.env.CHROME ||
  (process.platform === "darwin" ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" : "google-chrome");
const file = (p) => pathToFileURL(path.join(root, "public", p)).href;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const page = (body) => `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Gabarito:wght@400;500;600;800;900&display=block" rel="stylesheet">
<style>
  * { box-sizing: border-box; margin: 0; }
  html, body { width: 1200px; height: 630px; overflow: hidden; }
  body { background: #8ecbf0; color: #10293a; font-family: Gabarito, sans-serif; position: relative; }
  h1 { font-weight: 900; line-height: .98; letter-spacing: -.02em; text-wrap: balance; }
  .card { position: absolute; inset: 40px; display: flex; background: #fff; border-radius: 32px; overflow: hidden; }
  .text { flex: 1; min-width: 0; padding: 40px 36px 38px 44px; display: flex; flex-direction: column; }
  .kind { display: flex; align-items: center; gap: 12px; font-size: 25px; font-weight: 600; }
  .kind i { width: 24px; height: 24px; border-radius: 7px; }
  .lead { margin-top: 20px; font-size: 27px; line-height: 1.3; font-weight: 500; text-wrap: pretty; }
  .lead span { white-space: nowrap; }
  .foot { margin-top: auto; font-size: 22px; font-weight: 500; color: #48606e; }
  .chip { display: inline-block; margin-bottom: 16px; padding: 6px 14px; border-radius: 10px; background: #e4eef5; color: #10293a; font-weight: 600; }
  .chip--award { background: #ffbe0b; }
  .side { width: 590px; padding: 28px; display: flex; flex-wrap: wrap; gap: 14px; align-content: center; }
  .side img { width: 100%; aspect-ratio: 1.6; object-fit: cover; object-position: top; border-radius: 18px; }
  .side span { padding: 12px 22px; border-radius: 14px; background: #fff; font-size: 30px; font-weight: 600; }
</style></head><body>${body}</body></html>`;

function siteCard() {
  const town = pathToFileURL(path.join(import.meta.dirname, "og-town.jpg")).href;
  return page(`
  <img src="${town}" style="position:absolute; inset:0; width:1200px; height:630px;">
  <img src="${file("me.webp")}" style="position:absolute; left:48px; top:44px; width:132px; height:132px; object-fit:cover; object-position:50% 18%; border-radius:50%; border:5px solid #fff;">
  <div style="position:absolute; left:204px; top:42px;">
    <h1 style="font-size:72px; white-space:nowrap">Muhammad Abdullah</h1>
    <p style="margin-top:12px; font-size:24px; line-height:1.25; font-weight:600; white-space:nowrap">Product intern at ImagineArt.<br>Data Science student at NUST Islamabad.</p>
  </div>
  <p style="position:absolute; left:48px; bottom:40px; padding:8px 18px; border-radius:12px; background:#fff; font-size:24px; font-weight:600">${SITE_HOST}</p>`);
}

function projectCard(p) {
  const side = p.img
    ? `<img src="${file(`work/large/${p.img}.webp`)}">`
    : p.stack.map((s) => `<span>${esc(s)}</span>`).join("");
  const chip = p.award || (p.team && "Team project") || p.course;
  return page(`<div class="card">
    <div class="text">
      <p class="kind"><i style="background:${COLOR[p.slug]}"></i>${esc(p.kind)}</p>
      <h1 style="margin-top:22px; font-size:${p.name.length > 12 ? 58 : 76}px">${esc(p.name)}</h1>
      <p class="lead">${esc(p.sub).replace(/\S+-\S+/g, "<span>$&</span>")}</p>
      <div class="foot">${chip ? `<span class="chip${p.award ? " chip--award" : ""}">${esc(chip)}</span><br>` : ""}Built by Muhammad Abdullah</div>
    </div>
    <div class="side" style="background:${COLOR[p.slug]}">${side}</div>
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
      "import sys; from PIL import Image; Image.open(sys.argv[1]).convert('RGB').save(sys.argv[2], quality=82, optimize=True, progressive=True)",
      png, path.join(out, `${name}.jpg`)]);
    console.log(`public/og/${name}.jpg`);
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}
