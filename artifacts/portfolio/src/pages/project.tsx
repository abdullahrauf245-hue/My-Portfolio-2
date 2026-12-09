import { Link } from "wouter";
import { ArrowLeft, ArrowRight, ArrowUpRight, Play } from "lucide-react";
import { SiGithub } from "react-icons/si";
import { PROJECTS, type Project } from "@/site/data";
import { ContactSection, Thumb, usePageTitle } from "@/site/ui";

/* One project's page at /projects/<slug>: what it is, my part, links to the live site and the code. */
export default function ProjectPage({ project: p }: { project: Project }) {
  usePageTitle(`${p.name} | Muhammad Abdullah`);
  const next = PROJECTS[(PROJECTS.indexOf(p) + 1) % PROJECTS.length];
  /* One main action per project: the live site if there is one, else the demo, else the code. */
  const primary = p.live ? "live" : p.demo ? "demo" : "repo";
  const btn = (k: string) => (k === primary ? "f-btn f-btn--solid" : "f-btn");

  return (
    <>
      <article className="f-sec f-proj">
        <header className="f-proj__head">
          <Link className="f-back f-in" href="/projects"><ArrowLeft aria-hidden="true" /> All projects</Link>
          <h1 className="f-h f-h--project f-in"><span>{p.name}</span><span className="dim">{p.kind}</span></h1>
          <p className="f-lead f-in">{p.sub}</p>
          {(p.award || p.team || p.course) && (
            <p className="f-chips f-in">
              {p.award && <span className="f-chip f-chip--win">{p.award}</span>}
              {p.team && <span className="f-chip">Team project</span>}
              {p.course && <span className="f-chip">{p.course}</span>}
            </p>
          )}
          <div className="f-actions f-in">
            {p.live && <a className={btn("live")} href={p.live} target="_blank" rel="noreferrer">Live site <ArrowUpRight aria-hidden="true" /></a>}
            {p.demo && <a className={btn("demo")} href={p.demo} target="_blank" rel="noreferrer"><Play aria-hidden="true" /> Demo video</a>}
            {p.repo && <a className={btn("repo")} href={p.repo} target="_blank" rel="noreferrer"><SiGithub aria-hidden="true" /> Code on GitHub</a>}
          </div>
        </header>

        <figure className="f-proj__fig f-in">
          <div className="f-proj__shot"><Thumb p={p} large /></div>
          {p.caption && <figcaption className="f-proj__cap">{p.caption}</figcaption>}
        </figure>

        <h2 className="f-proj__h f-in">About</h2>
        <p className="f-proj__p f-in">{p.about}</p>

        {p.role && <>
          <h2 className="f-proj__h f-in">My part</h2>
          <p className="f-proj__p f-in">{p.role}</p>
        </>}

        {p.points && <>
          <h2 className="f-proj__h f-in">What it does</h2>
          <ul className="f-proj__list f-in">{p.points.map((pt) => <li key={pt}>{pt}</li>)}</ul>
        </>}

        <h2 className="f-proj__h f-in">Built with</h2>
        <ul className="f-stack f-in">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>

        <Link className="f-next f-in" href={`/projects/${next.slug}`}>
          <span><span className="f-next__label">Next project</span><b>{next.name}</b></span>
          <ArrowRight aria-hidden="true" />
        </Link>
      </article>
      <ContactSection />
    </>
  );
}
