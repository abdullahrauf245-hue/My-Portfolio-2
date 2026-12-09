import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { Link } from "wouter";
import { ArrowLeft, ArrowRight, ArrowUpRight, Play } from "lucide-react";
import { SiGithub } from "react-icons/si";
import { PROJECTS, type Project } from "./data";
import { Heading, Thumb } from "./ui";

/* The /projects page. The featured projects sit in a sideways row of big cards: the card
   in the middle is full size and the ones beside it shrink back. On a screen big enough to
   show a whole card, the row holds still when it reaches the top of the screen, scrolling
   down moves it sideways, and after the last card the page scrolls on. On phones and short
   screens it is a row you swipe. Above the row, a compact grid shows every featured project at a
   glance, so nobody has to scroll through the row to compare them. The other projects follow in a grid. */

const FEATURED = PROJECTS.filter((p) => p.featured);
const OTHERS = PROJECTS.filter((p) => !p.featured);
const PIN = "(min-width: 900px) and (min-height: 620px)";

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

function Chips({ p }: { p: Project }) {
  if (!p.award && !p.team && !p.course) return null;
  return (
    <p className="f-chips">
      {p.award && <span className="f-chip f-chip--win">{p.award}</span>}
      {p.team && <span className="f-chip">Team project</span>}
      {p.course && <span className="f-chip">{p.course}</span>}
    </p>
  );
}

type Controls = { go: (i: number) => void; step: (by: number) => void };

export function ProjectsShowcase() {
  const wrap = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const controls = useRef<Controls>({ go: () => {}, step: () => {} });
  const [pinned, setPinned] = useState(() => window.matchMedia(PIN).matches);
  const [at, setAt] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia(PIN);
    const update = () => setPinned(mq.matches);
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  /* Layout effect: the section gets its full height before the first paint, so the grid below doesn't jump. */
  useLayoutEffect(() => {
    const w = wrap.current, box = pin.current, t = track.current;
    if (!w || !box || !t) return;
    const cards = Array.from(t.children) as HTMLElement[];
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scroller: EventTarget = pinned ? window : t;
    let step = 0;   // from one card's middle to the next
    let run = 0;    // how far the row travels sideways (and, pinned, how far the page scrolls while it holds still)
    let current = 0;
    let target: number | null = null;   // where the arrows last sent the row, so quick presses add up
    let lastX = 0, raf = 0, idle = 0;

    const measure = () => {
      step = cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : 0;
      run = step * (cards.length - 1);
      w.style.height = pinned ? `${run + window.innerHeight}px` : "";
    };
    /* How far along the row is, in pixels. */
    const along = () => clamp(pinned ? -w.getBoundingClientRect().top : t.scrollLeft, 0, run);

    const paint = () => {
      raf = 0;
      const x = along();
      if (pinned) t.style.transform = `translate3d(${(-x).toFixed(1)}px, 0, 0)`;
      if (step) current = Math.round(x / step);
      if (!still && step) {
        cards.forEach((c, i) => {
          const k = 1 - Math.min(1, Math.abs(i * step - x) / step);
          const e = k * k * (3 - 2 * k);
          c.style.setProperty("--s", (0.86 + 0.14 * e).toFixed(4));
          c.style.setProperty("--o", (0.4 + 0.6 * e).toFixed(3));
        });
      }
      box.style.setProperty("--p", run ? (x / run).toFixed(4) : "0");
      setAt(current);
    };

    const go = (i: number) => {
      target = clamp(i, 0, cards.length - 1);
      const behavior: ScrollBehavior = still ? "instant" : "smooth";
      if (pinned) window.scrollTo({ top: w.getBoundingClientRect().top + window.scrollY + target * step, behavior });
      else t.scrollTo({ left: target * step, behavior });
    };
    controls.current = { go, step: (by) => go((target ?? current) + by) };

    /* Stopping well between two cards finishes the move in the direction you were scrolling.
       A stop close to a card stays put, so slow scrolling with a mouse wheel still gets there. */
    const settle = () => {
      target = null;
      const x = along();
      const moved = x - lastX;
      lastX = x;
      if (!pinned || still || !step || x <= 0 || x >= run) return;
      const part = x / step - Math.floor(x / step);
      if (part < 0.3 || part > 0.7) return;
      go(moved < 0 ? Math.floor(x / step) : Math.ceil(x / step));
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(paint);
      clearTimeout(idle);
      idle = window.setTimeout(settle, 180);
    };
    const onResize = () => { measure(); onScroll(); };

    measure();
    lastX = along();
    paint();
    scroller.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      scroller.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(raf);
      clearTimeout(idle);
      w.style.height = "";
      t.style.transform = "";
    };
  }, [pinned]);

  /* A card beside the middle one slides over first; the next click opens it. */
  const open = (e: MouseEvent, i: number) => {
    if (i !== at) { e.preventDefault(); controls.current.go(i); }
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); controls.current.step(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); controls.current.step(-1); }
  };
  const last = FEATURED.length - 1;

  return (
    <section className="f-sec f-show" id="projects">
      <Heading top="Recent" dim="Projects" />

      <div className="f-glance">
        <ul className="f-glance__grid" aria-label="Featured projects at a glance">
          {FEATURED.map((p) => (
            <li key={p.slug} className="f-gl f-in">
              <div className="f-gl__shot"><Thumb p={p} /></div>
              <div className="f-gl__body">
                <h3 className="f-gl__name">{p.name} <span className="dim">{p.kind}</span></h3>
                <p className="f-gl__sub">{p.sub}</p>
                {p.award && <p className="f-gl__win">{p.award}</p>}
                <Link className="f-gl__link" href={`/projects/${p.slug}`}>
                  View case study<span className="f-sr"> of {p.name}</span> <ArrowRight aria-hidden="true" />
                </Link>
              </div>
            </li>
          ))}
        </ul>
        <h3 className="f-show__h f-in">Up <span className="dim">close</span></h3>
      </div>

      <div ref={wrap} className={pinned ? "f-show__wrap is-pinned" : "f-show__wrap"}>
        <div ref={pin} className="f-show__pin">
          <div ref={track} className="f-show__track" role="group" aria-label="Featured projects" onKeyDown={onKey}>
            {FEATURED.map((p, i) => (
              <article key={p.slug} className="f-fc" onFocus={() => { if (i !== at) controls.current.go(i); }}>
                <div className="f-fc__shot"><Thumb p={p} large /></div>
                <div className="f-fc__meta">
                  <div>
                    <h3 className="f-fc__name">
                      <Link className="f-fc__link" href={`/projects/${p.slug}`} onClick={(e) => open(e, i)}>{p.name}</Link>{" "}
                      <span className="dim">{p.kind}</span>
                    </h3>
                    <p className="f-fc__sub">{p.sub}</p>
                    <Chips p={p} />
                  </div>
                  <div className="f-fc__acts">
                    <Link className="f-btn f-btn--solid" href={`/projects/${p.slug}`} tabIndex={-1} aria-hidden="true" onClick={(e) => open(e, i)}>Case study <ArrowRight aria-hidden="true" /></Link>
                    {p.live && <a className="f-btn" href={p.live} target="_blank" rel="noreferrer">Live site <ArrowUpRight aria-hidden="true" /></a>}
                    {p.demo && <a className="f-btn" href={p.demo} target="_blank" rel="noreferrer"><Play aria-hidden="true" /> Demo</a>}
                    {p.repo && <a className="f-btn" href={p.repo} target="_blank" rel="noreferrer"><SiGithub aria-hidden="true" /> Code</a>}
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="f-show__ctrl">
            <button type="button" aria-label="Previous project" aria-disabled={at === 0} onClick={() => controls.current.step(-1)}><ArrowLeft aria-hidden="true" /></button>
            <span className="f-show__count"><b>{at + 1}</b> / {FEATURED.length}</span>
            <span className="f-show__bar" aria-hidden="true"><i /></span>
            <button type="button" aria-label="Next project" aria-disabled={at === last} onClick={() => controls.current.step(1)}><ArrowRight aria-hidden="true" /></button>
          </div>
          {pinned && <p className="f-show__hint">Keep scrolling to move through them</p>}
        </div>
      </div>

      <div className="f-show__more">
        <h3 className="f-show__h f-in">More <span className="dim">projects</span></h3>
        <div className="f-show__grid f-in">
          {OTHERS.map((p) => (
            <article key={p.slug} className="f-pt">
              <div className="f-pt__shot"><Thumb p={p} /></div>
              <h4 className="f-pt__name">
                <Link className="f-pt__link" href={`/projects/${p.slug}`}>{p.name}</Link>
                <span className="dim">{p.kind}</span>
              </h4>
              <p className="f-pt__sub">{p.sub}</p>
              <Chips p={p} />
              <p className="f-pt__links">
                <Link href={`/projects/${p.slug}`} tabIndex={-1} aria-hidden="true">Case study <ArrowRight aria-hidden="true" /></Link>
                {p.live && <a href={p.live} target="_blank" rel="noreferrer">Live site <ArrowUpRight aria-hidden="true" /></a>}
                {p.repo && <a href={p.repo} target="_blank" rel="noreferrer"><SiGithub aria-hidden="true" /> Code</a>}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
