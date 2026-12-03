import { GH_USER } from "./data";

export type Day = { date: string; count: number; level: number };

/* Public API that reads GitHub's contribution graph. index.html preloads this exact URL,
   so the request runs while the page's JavaScript is still downloading. */
const URL = `https://github-contributions-api.jogruber.de/v4/${GH_USER}?y=last`;
const KEY = "gh-contributions";

let request: Promise<Day[]> | null = null;

/* One request per visit, shared by every page. main.tsx starts it as the app boots. */
export function loadContributions(): Promise<Day[]> {
  if (!request) {
    request = fetch(URL)
      .then((res) => {
        if (!res.ok) throw new Error(`Contributions API answered ${res.status}`);
        return res.json() as Promise<{ contributions: Day[] }>;
      })
      .then(({ contributions }) => {
        try { localStorage.setItem(KEY, JSON.stringify(contributions)); } catch { /* storage full or blocked */ }
        return contributions;
      });
    request.catch(() => { request = null; }); // let the next page view try again
  }
  return request;
}

/* The graph this browser saw last time, so a repeat visit draws it at once. */
export function cachedContributions(): Day[] | null {
  try {
    const days: unknown = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return Array.isArray(days) && days.length > 0 ? (days as Day[]) : null;
  } catch {
    return null;
  }
}
