import type { CSSProperties } from "react";
import { Link } from "wouter";
import { CV, EMAIL, LINKEDIN, PROJECTS, type Project } from "@/site/data";
import { usePageTitle } from "@/site/usePageTitle";
import { COLOR } from "@/town/colors";
import { PAGE_NIGHT, useDaylight } from "@/town/daylight";
import "@/town/theme.css";
import "@/town/pages.css";

/* One project's page at /projects/<slug>: what it is, my part, links to the live site and the code. */
export default function ProjectPage({ project: p }: { project: Project }) {
  usePageTitle(`${p.name} | Muhammad Abdullah`);
  const { night, toggle } = useDaylight(PAGE_NIGHT);
  const next = PROJECTS[(PROJECTS.indexOf(p) + 1) % PROJECTS.length];
  /* One main action per project: the live site if there is one, else the demo, else the code. */
  const primary = p.live ? "live" : p.demo ? "demo" : "repo";
  const cls = (k: string) => (k === primary ? "btn main" : "btn");

  return (
    <div className={night ? "town night page" : "town page"} style={{ "--project": COLOR[p.slug] } as CSSProperties}>
      <header className="bar">
        <Link className="btn me" href="/">Abdullah</Link>
        <button type="button" className="btn" onClick={toggle} aria-label={night ? "Switch to day" : "Switch to night"}>{night ? "Day" : "Night"}</button>
        <Link className="btn" href={`/#${p.slug}`}>See it in the town</Link>
      </header>

      <main>
        <h1>{p.name}</h1>
        <p className="lead">{p.sub}</p>
        <ul className="chips">
          <li><i />{p.kind}</li>
          {p.award && <li className="win">{p.award}</li>}
          {p.team && <li>Team project</li>}
          {p.course && <li>{p.course}</li>}
        </ul>
        <div className="row">
          {p.live && <a className={cls("live")} href={p.live} target="_blank" rel="noreferrer">{p.play ? "Play the game" : "Live site"}</a>}
          {p.demo && <a className={cls("demo")} href={p.demo} target="_blank" rel="noreferrer">Demo video</a>}
          {p.repo && <a className={cls("repo")} href={p.repo} target="_blank" rel="noreferrer">Code on GitHub</a>}
        </div>

        {p.img ? (
          <figure className="card shot">
            <img src={`/work/large/${p.img}.webp`} alt={`${p.name} screenshot`} width={1440} height={900} />
            {p.caption && <figcaption>{p.caption}</figcaption>}
          </figure>
        ) : (
          /* No screenshot: the project's building with its name on the sign. */
          <div className="card house" aria-hidden="true">
            <div className="roof" />
            <div className="walls"><b>{p.name}</b><span /><span /><span /></div>
          </div>
        )}

        <div className="cols">
          <section className="card in">
            <h2>About</h2>
            <p>{p.about}</p>
            {p.points && <>
              <h2>What it does</h2>
              <ul className="points">{p.points.map((pt) => <li key={pt}>{pt}</li>)}</ul>
            </>}
          </section>
          <section className="card in">
            {p.role && <>
              <h2>My part</h2>
              <p>{p.role}</p>
            </>}
            <h2>Built with</h2>
            <ul className="stack">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
          </section>
        </div>

        <Link className="card next" href={`/projects/${next.slug}`}>
          {next.img
            ? <img src={`/work/${next.img}.webp`} alt="" width={1440} height={900} loading="lazy" />
            : <i style={{ background: COLOR[next.slug] }} />}
          <span>Next project<b>{next.name}</b></span>
        </Link>

        <section className="contact">
          <h2>Get in touch</h2>
          <a className="mail" href={`mailto:${EMAIL}`}>{EMAIL}</a>
          <div className="row">
            <a className="btn" href={LINKEDIN} target="_blank" rel="noreferrer">LinkedIn</a>
            <a className="btn" href={CV} download>Download my CV</a>
          </div>
        </section>
      </main>
    </div>
  );
}
