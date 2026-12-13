import { useEffect } from "react";
import { Sheet } from "@/sticker/Sheet";
import { Awards, Contact, Experience, GitHub, ProjectsRow, Tools } from "@/sticker/Sections";
import { usePageTitle } from "@/sticker/usePageTitle";
import "@/sticker/sticker.css";

/* The whole site on one page: the sticker sheet, then every section.
   section: the part to scroll to, for the old /projects, /experience... links and for /#projects. */
export default function Home({ section }: { section?: string }) {
  usePageTitle("Muhammad Abdullah, AI and full-stack developer");

  useEffect(() => {
    const id = section ?? window.location.hash.slice(1);
    if (!id) return;
    const frame = requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: "start" }));
    return () => cancelAnimationFrame(frame);
  }, [section]);

  return (
    <div className="s-site">
      <Sheet />
      <ProjectsRow />
      <Experience />
      <Tools />
      <Awards />
      <GitHub />
      <Contact />
    </div>
  );
}
