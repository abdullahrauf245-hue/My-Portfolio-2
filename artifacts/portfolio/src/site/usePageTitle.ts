import { useEffect } from "react";

export function usePageTitle(title: string, noindex = false) {
  useEffect(() => { document.title = title; }, [title]);
  /* The server answers 404 with noindex in the HTML (see notFoundHtml in vite.config.ts). Moving between pages
     inside the app keeps that HTML, so each page sets its own robots value here. */
  useEffect(() => {
    document.querySelector<HTMLMetaElement>('meta[name="robots"]')!.content = noindex ? "noindex" : "index, follow, max-image-preview:large";
  }, [noindex]);
}
