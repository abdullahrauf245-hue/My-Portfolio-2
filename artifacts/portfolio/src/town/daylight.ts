import { useLayoutEffect, useSyncExternalStore } from "react";

/* The sky follows the visitor's own clock: day, sunset, night. The button in the header overrides it, and the choice is saved.
   Light is one number: 0 morning, 0.3 noon, 0.72 sunset, 1 night. The colours for each are in 3d/scene.ts. */
const HOURS: [hour: number, light: number][] = [
  [0, 1], [5, 1], [6, 0.72], [7, 0], [12, 0.3], [16.5, 0.5], [18, 0.72], [19.5, 1], [24, 1],
];

export function lightAt(date: Date) {
  const hour = date.getHours() + date.getMinutes() / 60;
  const i = HOURS.findIndex(([h]) => hour < h);
  const [h0, l0] = HOURS[i - 1];
  const [h1, l1] = HOURS[i];
  return l0 + ((l1 - l0) * (hour - h0)) / (h1 - h0);
}

/* Night, in hours on the clock: from sunset on (17:19 to 6:08), dark words on the sky are hard to read. */
const NIGHT_FROM = 17 + 19 / 60;
const NIGHT_TO = 6 + 8 / 60;
const KEY = "sky"; // localStorage: "day" or "night"
const DAY_SKY = "#7fb2d9"; // also in index.html
export const HOME_NIGHT = "#0c1730"; // the top of the night sky in town.css
export const PAGE_NIGHT = "#081233"; // the same in pages.css

/* Runs in <head>, before the first paint, so a night visitor never sees the day sky (vite.config.ts puts it there).
   index.html already has the day colours. paint() below does the same once React runs. */
export const SKY_SCRIPT = `(function(){var s;try{s=localStorage.getItem("${KEY}")}catch(e){}var d=new Date(),h=d.getHours()+d.getMinutes()/60;if(s==="night"||s!=="day"&&(h>=${NIGHT_FROM}||h<${NIGHT_TO})){var r=document.documentElement;r.classList.add("sky-night");r.style.background="${HOME_NIGHT}";document.querySelector('meta[name="theme-color"]').content="${HOME_NIGHT}"}})()`;

function paint(night: boolean, nightSky: string) {
  const color = night ? nightSky : DAY_SKY;
  const root = document.documentElement;
  root.classList.toggle("sky-night", night);
  root.style.background = color;
  document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!.content = color;
}

function saved() {
  try {
    const sky = localStorage.getItem(KEY);
    return sky === "day" || sky === "night" ? sky : null;
  } catch { return null; } // storage is blocked
}

let chosen = saved();
const listeners = new Set<() => void>();
const light = () => chosen ? (chosen === "night" ? 1 : 0.3) : Math.round(lightAt(new Date()) * 100) / 100;
function isNight() {
  if (chosen) return chosen === "night";
  const now = new Date();
  const hour = now.getHours() + now.getMinutes() / 60;
  return hour >= NIGHT_FROM || hour < NIGHT_TO;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const timer = setInterval(listener, 60_000); // keep up with the clock while the page stays open
  return () => { listeners.delete(listener); clearInterval(timer); };
}

/* nightSky: the colour behind the page at night, the top of that page's own sky. */
export function useDaylight(nightSky = HOME_NIGHT) {
  const now = useSyncExternalStore(subscribe, light);
  const night = useSyncExternalStore(subscribe, isNight);
  useLayoutEffect(() => paint(night, nightSky), [night, nightSky]);
  return {
    light: now,
    night,
    toggle() {
      chosen = night ? "day" : "night";
      try { localStorage.setItem(KEY, chosen); } catch { /* storage is blocked: the choice lasts for this visit */ }
      listeners.forEach((l) => l());
    },
  };
}
