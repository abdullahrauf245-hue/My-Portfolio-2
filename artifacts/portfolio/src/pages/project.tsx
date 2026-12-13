import { Link } from "wouter";
import { PROJECTS, type Project } from "@/site/data";
import { Contact } from "@/sticker/Sections";
import { colorOf } from "@/sticker/stickers";
import { usePageTitle } from "@/sticker/usePageTitle";
import "@/sticker/sticker.css";

/* One project's page at /projects/<slug>: what it is, my part, links to the live site and the code. */
export default function ProjectPage({ project: p }: { project: Project }) {
  usePageTitle(`${p.name} | Muhammad Abdullah`);
  const next = PROJECTS[(PROJECTS.indexOf(p) + 1) % PROJECTS.length];
  const c = colorOf(p);
  const nc = colorOf(next);
  /* One main action per project: the live site if there is one, else the demo, else the code. */
  const primary = p.live ? "live" : p.demo ? "demo" : "repo";
  const cls = (k: string) => (k === primary ? "s-pill s-pill--solid s-pill--lg" : "s-pill s-pill--lg");

  return (
    <div className="s-site">
      <header className="s-bar">
        <Link className="s-bar__logo" href="/">abdullah<span>.</span></Link>
        <Link className="s-pill" href="/#projects">All projects</Link>
      </header>

      <article className="s-case">
        <header className="s-case__head">
          <span className="s-case__kind" style={{ background: c.bg, color: c.fg }}>{p.kind}</span>
          <h1>{p.name}</h1>
          <p className="s-case__lead">{p.sub}</p>
          {(p.award || p.team || p.course) && (
            <p className="s-case__chips">
              {p.award && <span className="s-chip s-chip--y">{p.award}</span>}
              {p.team && <span className="s-chip s-chip--w">Team project</span>}
              {p.course && <span className="s-chip s-chip--w">{p.course}</span>}
            </p>
          )}
          <div className="s-case__acts">
            {p.live && <a className={cls("live")} href={p.live} target="_blank" rel="noreferrer">Live site</a>}
            {p.demo && <a className={cls("demo")} href={p.demo} target="_blank" rel="noreferrer">Demo video</a>}
            {p.repo && <a className={cls("repo")} href={p.repo} target="_blank" rel="noreferrer">Code on GitHub</a>}
          </div>
        </header>

        <figure className="s-case__fig">
          {p.img
            ? <img src={`/work/large/${p.img}.webp`} alt={`${p.name} screenshot`} />
            : <div className="s-case__mock" style={{ background: c.bg, color: c.fg }}>{p.name}</div>}
          {p.caption && <figcaption>{p.caption}</figcaption>}
        </figure>

        <div className="s-case__body">
          <h2>About</h2>
          <p>{p.about}</p>

          {p.role && <>
            <h2>My part</h2>
            <p>{p.role}</p>
          </>}

          {p.points && <>
            <h2>What it does</h2>
            <ul className="s-case__list">{p.points.map((pt) => <li key={pt}>{pt}</li>)}</ul>
          </>}

          <h2>Built with</h2>
          <ul className="s-case__stack">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
        </div>

        <Link className="s-next" href={`/projects/${next.slug}`}>
          <span className="s-next__dot" style={{ background: nc.bg, color: nc.fg }}>
            {next.img ? <img src={`/work/${next.img}.webp`} alt="" loading="lazy" /> : next.name.slice(0, 1)}
          </span>
          <span><small>Next project</small><b>{next.name}</b></span>
        </Link>
      </article>
      <Contact />
    </div>
  );
}
