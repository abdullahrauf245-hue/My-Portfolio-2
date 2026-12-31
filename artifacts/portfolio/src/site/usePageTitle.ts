import { useEffect } from "react";

export function usePageTitle(title: string, noindex = false) {
  useEffect(() => { document.title = title; }, [title]);
  /* A page that does not exist still answers 200 (the app handles every URL), so tell search engines to skip it. */
  useEffect(() => {
    if (!noindex) return;
    const m = document.createElement("meta");
    m.name = "robots";
    m.content = "noindex";
    document.head.append(m);
    return () => m.remove();
  }, [noindex]);
}
