import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { cachedContributions, loadContributions, streaks, type Day } from "@/site/contributions";
import { AWARDS, CV, EMAIL, GH, JOBS, LINKEDIN, PROJECTS, TOOLS, type Project } from "@/site/data";
import type { Town as Town3D } from "./3d/scene";
import { Chat, type ChatMsg } from "./Chat";
import { COLOR } from "./colors";
import { useDaylight } from "./daylight";
import "./theme.css";
import "./town.css";

/* Names used by old links (/experience, /#projects...) and the section each one means now. */
const ALIAS: Record<string, string> = { projects: PROJECTS[0].slug, experience: "work", github: "fields" };

const out = { target: "_blank", rel: "noreferrer" };

function Stop({ p }: { p: Project }) {
  return (
    <section id={p.slug}>
      <div className="card">
        {p.img && <img src={`/work/${p.img}.webp`} alt={`Screenshot of ${p.name}`} width={800} height={500} loading="lazy" />}
        <div className="in">
          <h2>{p.name}</h2>
          {p.award && <p className="win">{p.award}</p>}
          <p className="lead">{p.sub}</p>
          {p.slug === "khabardar" && (
            <div id="flood">
              <label htmlFor="rise">Raise the river</label>
              <input type="range" id="rise" min={0} max={100} defaultValue={0} />
              <output htmlFor="rise" id="risk">Drag it and see which buildings are in danger. This is a toy. The real one uses river forecasts.</output>
            </div>
          )}
          <details>
            <summary>What it does and how I built it</summary>
            <p>{p.about}</p>
            {p.points && <ul>{p.points.map((x) => <li key={x}>{x}</li>)}</ul>}
            {p.role ? <p><b>My part:</b> {p.role}</p> : p.team && <p>Team project with classmates.</p>}
            <p className="soft">Built with {p.stack.join(", ")}.</p>
            <Link className="more" href={`/projects/${p.slug}`}>Open the full project page</Link>
          </details>
          <div className="row">
            {p.live && <a className="btn main" href={p.live} {...out}>{p.play ? "Play the game" : "Open the site"}</a>}
            {p.demo && <a className="btn" href={p.demo} {...out}>Watch the demo</a>}
            {p.repo && <a className={p.live ? "btn" : "btn main"} href={p.repo} {...out}>Read the code</a>}
          </div>
        </div>
      </div>
    </section>
  );
}

function List({ items }: { items: { name: string; date: string; sub: string }[] }) {
  return <ul className="jobs">{items.map((x) => <li key={x.name}><b>{x.name}</b><span className="soft">{x.date}</span><br />{x.sub}</li>)}</ul>;
}

function GitHub({ days }: { days: Day[] | null }) {
  const total = days?.reduce((sum, d) => sum + d.count, 0);
  const streak = days && streaks(days);
  const best = days?.reduce((a, b) => (b.count > a.count ? b : a));
  return (
    <section id="fields">
      <div className="card">
        <div className="in">
          <h2>A year of code, planted</h2>
          {total !== undefined && <p className="lead">{total.toLocaleString("en-US")} contributions in the last year</p>}
          {streak && streak.best > 1 && <p className="win">Best streak: {streak.best} days in a row</p>}
          {streak && streak.current > 1 && streak.current < streak.best && <p>Current streak: {streak.current} days.</p>}
          <p>Each plant is one day. The taller it is, the more I pushed to GitHub that day.</p>
          {best && best.count > 0 && (
            <p className="soft">Biggest day: {best.count} on {new Date(best.date).toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" })}.</p>
          )}
          <a className="btn main" href={GH} {...out}>See my GitHub</a>
        </div>
      </div>
    </section>
  );
}

/* The home page. The words are plain HTML and show at once; the 3D town loads behind them.
   section: the part to open at, for the old /projects, /experience... links. */
export function Town({ section }: { section?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const map = useRef<HTMLDetailsElement>(null);
  const town = useRef<Town3D | null>(null);
  const [flat, setFlat] = useState(false);
  const [days, setDays] = useState<Day[] | null>(cachedContributions);
  const [asking, setAsking] = useState(false);
  const [msgs, setMsgs] = useState<ChatMsg[]>([]);
  const { light, night, toggle } = useDaylight();
  const latest = useRef({ light, days });
  latest.current = { light, days };
  const closeChat = useCallback(() => setAsking(false), []);

  useEffect(() => {
    let gone = false;
    loadContributions().then((d) => { if (!gone) setDays(d); }, () => {});
    const hash = section ?? decodeURIComponent(location.hash.slice(1));
    const id = ALIAS[hash] ?? hash;
    // The signs are drawn on canvases, so the font has to be there first.
    const font = Promise.race([document.fonts.load('800 40px "Gabarito Variable"'), new Promise((r) => setTimeout(r, 2500))]).catch(() => {});
    Promise.all([import("./3d/scene"), font]).then(([{ startTown }]) => {
      if (gone || !root.current) return;
      town.current = startTown(root.current);
      town.current.light(latest.current.light);
      if (latest.current.days) town.current.plant(latest.current.days);
      if (id) town.current.go(id, true);
    }).catch(() => {
      // No WebGL, or the 3D code did not load: the same words on a plain page.
      if (gone) return;
      setFlat(true);
      if (id) requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
    });
    return () => { gone = true; town.current?.stop(); town.current = null; };
  }, []);

  useEffect(() => { town.current?.light(light); }, [light]);
  useEffect(() => { if (days) town.current?.plant(days); }, [days]);

  useEffect(() => {
    const shut = (e: Event) => {
      const m = map.current;
      if (!m?.open) return;
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !m.contains(e.target as Node)) m.open = false;
    };
    // Opening "What it does" keeps the line you clicked in place, although the card gets taller.
    const details = (e: MouseEvent) => {
      const s = (e.target as Element).closest<HTMLElement>(".in summary");
      if (!s) return;
      e.preventDefault();
      const y = s.getBoundingClientRect().top;
      const d = s.parentElement as HTMLDetailsElement;
      const card = d.closest<HTMLElement>(".card")!, top = card.getBoundingClientRect().top;
      d.open = !d.open;
      // On a phone the page is snapped to this section and the card opens upwards; scrolling would snap to another project.
      if (getComputedStyle(card.parentElement!).scrollSnapAlign !== "none") return;
      if (getComputedStyle(card).position === "sticky") {
        // Scroll to where the card, before it sticks, has its top at the same height as now.
        const part = card.parentElement!;
        scrollTo({ top: part.offsetTop + parseFloat(getComputedStyle(part).paddingTop) - top, behavior: "instant" });
        return;
      }
      scrollBy({ top: s.getBoundingClientRect().top - y, behavior: "instant" });
    };
    const el = root.current!;
    addEventListener("pointerdown", shut);
    addEventListener("keydown", shut);
    el.addEventListener("click", details);
    return () => { removeEventListener("pointerdown", shut); removeEventListener("keydown", shut); el.removeEventListener("click", details); };
  }, []);

  return (
    <div ref={root} className={`town home${night ? " night" : ""}${flat ? " flat" : ""}`}>
      <canvas id="c" aria-hidden="true" />
      <div id="names" aria-hidden="true" />
      <header>
        <a className="me btn" href="#top">Abdullah</a>
        <button type="button" className="btn sky" onClick={toggle} aria-label={night ? "Switch to day" : "Switch to night"}>{night ? "Day" : "Night"}</button>
        <a className="btn hide" href="#work">Experience</a>
        <details id="map" ref={map}>
          <summary className="btn"><span className="hide">All projects</span><span className="phone">Menu</span></summary>
          <nav aria-label="Projects" onClick={() => { map.current!.open = false; }}>
            {PROJECTS.map((p) => <a key={p.slug} href={`#${p.slug}`}><i style={{ background: COLOR[p.slug] }} />{p.name}</a>)}
            <a className="phone" href="#work">Experience</a>
            <a className="phone" href="#contact">Contact</a>
            <button type="button" className="phone" onClick={() => setAsking(true)}>Ask me</button>
          </nav>
        </details>
        <button type="button" className="btn hide" onClick={() => setAsking(true)}>Ask me</button>
        <a className="btn main hide" href="#contact">Contact</a>
      </header>
      <main>
        <section id="top">
          <div>
            <h1>Hi, I'm Abdullah. I built this town.</h1>
            <p>I study Data Science at NUST Islamabad and I'm a product intern at ImagineArt, the glass tower. The other buildings are my projects. Scroll to walk through, or tap one.</p>
            <div className="row">
              <a className="btn main" href={`#${PROJECTS[0].slug}`}>Start walking</a>
              <a className="btn" href={CV} {...out}>Open my CV</a>
              <button type="button" className="btn" onClick={() => setAsking(true)}>Ask me</button>
            </div>
          </div>
          <p className="slow"><span className="big">Scroll slowly to see every project</span><span className="small">Swipe up to see every project</span></p>
        </section>
        <div id="stops">{PROJECTS.map((p) => <Stop key={p.slug} p={p} />)}</div>
        <section id="work">
          <div className="card wide">
            <div className="in">
              <h2>Where I've worked</h2>
              <p>ImagineArt, by Vyro, is the tallest building in town. It's where I work now. The sign in front names the other places.</p>
              <List items={JOBS} />
            </div>
          </div>
        </section>
        <GitHub days={days} />
        <section id="awards">
          <div className="card wide">
            <div className="in">
              <h2>First out of 101 teams</h2>
              <List items={AWARDS.map((a) => ({ name: a.title, date: a.date, sub: a.sub }))} />
            </div>
          </div>
        </section>
        <section id="tools">
          <div className="card">
            <div className="in">
              <h2>What the town is built with</h2>
              <ul className="tools">{TOOLS.map((t) => <li key={t.name}><img src={`/icons/${t.icon}.svg`} alt="" width={26} height={26} loading="lazy" />{t.name}</li>)}</ul>
            </div>
          </div>
        </section>
        <section id="contact">
          <div>
            <h2>There's room for one more building.</h2>
            <p>I'm open to internships, freelance work and collaborations. Tell me what you're building.</p>
            <a className="mail" href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <div className="row">
              <a className="btn" href={LINKEDIN} {...out}>LinkedIn</a>
              <a className="btn" href={GH} {...out}>GitHub</a>
              <a className="btn" href={CV} {...out}>Open my CV</a>
            </div>
            <p className="foot">Muhammad Abdullah, Islamabad, {new Date().getFullYear()}</p>
          </div>
        </section>
      </main>
      <div id="tip" role="status" />
      {asking && <Chat msgs={msgs} setMsgs={setMsgs} close={closeChat} />}
    </div>
  );
}
