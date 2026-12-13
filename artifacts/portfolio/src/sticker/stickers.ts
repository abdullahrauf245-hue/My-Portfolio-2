import { PROJECTS, type Project } from "@/site/data";

/* Each project's sticker colours, picked from its own screenshot. fg is the text on top. */
export const COLORS: Record<string, { bg: string; fg: string }> = {
  "khabardar": { bg: "#2f55e4", fg: "#ffffff" },
  "jarvis": { bg: "#0f2236", fg: "#4fd1ff" },
  "body-band": { bg: "#1c1f24", fg: "#ffffff" },
  "intrux": { bg: "#ff9a1f", fg: "#121212" },
  "internpulse": { bg: "#3b6cf6", fg: "#ffffff" },
  "whatsapp-scheduler": { bg: "#25d366", fg: "#121212" },
  "muslim-traders": { bg: "#f3e7cf", fg: "#6b3f12" },
  "nust-pulse": { bg: "#dcdcfb", fg: "#3730a3" },
  "nust-cafe": { bg: "#b4520f", fg: "#ffffff" },
  "studysnap": { bg: "#f4f2ec", fg: "#1f2937" },
  "kidney-dbms": { bg: "#ff3434", fg: "#ffffff" },
};

export const colorOf = (p: Project) => COLORS[p.slug] ?? { bg: "#ffd23f", fg: "#121212" };

/* Where a project's round sticker links to: its live site, else its code. */
export const linkOf = (p: Project) => p.live ?? p.demo ?? p.repo ?? `/projects/${p.slug}`;

/* The sticker sheet at the top of the home page. x and y place each sticker on a 1000px-wide
   sheet (the sheet scales down on laptops; on tablets and phones the stickers just wrap).
   shape: circle, pill or square, the only three shapes on the site.
   glyph: a small line drawing under the title. panel: the longer text in the side panel. */
export type Sticker = {
  id: string;
  slug?: string;
  title: string;
  tag: string;
  urdu?: string;
  glyph?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  shape: "circle" | "pill" | "square";
  fs: number;
  tfs?: number;
  bg: string;
  fg: string;
  panel: string;
  note: string;
  stack: string;
};

const project = (slug: string) => {
  const p = PROJECTS.find((x) => x.slug === slug);
  if (!p) throw new Error(`stickers.ts: no project "${slug}" in data.ts`);
  return p;
};

const fromProject = (slug: string, rest: Omit<Sticker, "id" | "slug" | "bg" | "fg" | "stack" | "title"> & { title?: string; stack?: string }): Sticker => {
  const p = project(slug);
  return { id: slug, slug, title: rest.title ?? p.name, stack: rest.stack ?? p.stack.slice(0, 4).join(" · "), ...colorOf(p), ...rest };
};

export const STICKERS: Sticker[] = [
  fromProject("khabardar", {
    tag: "1st of 101 teams", urdu: "خبردار", x: 44, y: 350, w: 170, h: 170, shape: "circle", fs: 24,
    glyph: "M2 8c6-6 10 6 16 0s10 6 16 0 10 6 16 0 8 5 12 0M2 18c6-6 10 6 16 0s10 6 16 0 10 6 16 0 8 5 12 0",
    panel: "Flood warnings for your house, not your district. It scores 44,000 buildings one by one, and in a replay of the 2022 floods it warned Dadu 10 days before the peak.",
    note: "1st of 101 teams",
  }),
  fromProject("jarvis", {
    tag: "works offline", x: 234, y: 385, w: 170, h: 100, shape: "pill", fs: 26,
    glyph: "M10 12v0M18 7v10M26 3v18M34 8v8M42 5v14M50 10v4M58 12v0",
    panel: "A voice assistant that runs on your own computer with no internet. Wake word, speech to text, a local model that calls tools, and face unlock.",
    note: "Solo project",
  }),
  fromProject("body-band", {
    tag: "your pulse, as music", x: 429, y: 355, w: 160, h: 160, shape: "square", fs: 22,
    glyph: "M2 12h16l4-9 6 18 5-13 3 4h26",
    panel: "Reads your heartbeat and breathing through an ordinary webcam and turns them into music, right in the browser.",
    note: "Solo project",
  }),
  fromProject("nust-pulse", {
    tag: "campus events", x: 619, y: 355, w: 160, h: 160, shape: "circle", fs: 18,
    panel: "Events and society discovery for NUST students.",
    note: "CS-212 project",
  }),
  fromProject("internpulse", {
    tag: "rate your internship", x: 44, y: 575, w: 170, h: 100, shape: "pill", fs: 20,
    glyph: "M6 13l4 4 8-9M26 13l4 4 8-9M46 13l4 4 8-9",
    panel: "Glassdoor-style reviews for internships at NSTP companies and SEECS labs, with filters, company pages and a three-step review form.",
    note: "Solo project",
  }),
  fromProject("intrux", {
    tag: "sees intruders", x: 239, y: 545, w: 160, h: 160, shape: "square", fs: 28,
    glyph: "M10 12c7-9 37-9 44 0-7 9-37 9-44 0zM32 7a5 5 0 1 0 0.01 0",
    panel: "Watches home camera feeds and spots people in real time with YOLOv8. Detections land on an operator dashboard with live feeds and alerts.",
    note: "",
  }),
  fromProject("muslim-traders", {
    tag: "since 1988 · Chakwal", x: 429, y: 545, w: 160, h: 160, shape: "circle", fs: 18,
    panel: "The website for my family’s PTC distributorship in Chakwal: 375+ distributors and 400,000+ stores.",
    note: "Family business",
  }),
  {
    id: "chat", title: "Ask me", tag: "AI chat · open model", x: 809, y: 355, w: 160, h: 160, shape: "circle", fs: 30,
    glyph: "M8 6h40a6 6 0 0 1 6 6v4a6 6 0 0 1-6 6H24l-10 6v-6H8a6 6 0 0 1-6-6v-4a6 6 0 0 1 6-6z",
    bg: "#c6ff4a", fg: "#121212", panel: "", note: "", stack: "",
  },
  {
    id: "imagineart", title: "ImagineArt", tag: "product intern · now", x: 614, y: 555, w: 360, h: 140, shape: "pill", fs: 46, tfs: 14,
    bg: "#ffd23f", fg: "#121212",
    panel: "Product intern at ImagineArt (Vyro), an AI image and video platform. Half product, half engineering: I talk to users, work out what they need, then build and ship features with Claude Code and AI workflows.\n\nBefore this: ZEMT (frontend), FlyRank (UI/UX), Dev Weekends fellowship.",
    note: "Current role · Dec 2026 – now",
    stack: "Product · Engineering · AI workflows",
  },
];

export const projectOf = (s: Sticker) => (s.slug ? project(s.slug) : undefined);
