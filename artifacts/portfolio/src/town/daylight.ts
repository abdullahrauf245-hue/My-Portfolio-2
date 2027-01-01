import { useSyncExternalStore } from "react";

/* The sky follows the visitor's own clock: day, sunset, night. The button in the header overrides it for this visit.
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

let chosen: number | null = null;
const listeners = new Set<() => void>();
const light = () => chosen ?? Math.round(lightAt(new Date()) * 100) / 100;

function subscribe(listener: () => void) {
  listeners.add(listener);
  const timer = setInterval(listener, 60_000); // keep up with the clock while the page stays open
  return () => { listeners.delete(listener); clearInterval(timer); };
}

export function useDaylight() {
  const now = useSyncExternalStore(subscribe, light);
  const night = now > 0.62; // from sunset on, dark words on the sky are hard to read
  return {
    light: now,
    night,
    toggle() { chosen = night ? 0.3 : 1; listeners.forEach((l) => l()); },
  };
}
