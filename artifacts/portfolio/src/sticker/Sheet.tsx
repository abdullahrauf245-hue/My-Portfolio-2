import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { Link } from "wouter";
import { CV, EMAIL, LINKEDIN, PROJECTS } from "@/site/data";
import { STICKERS, projectOf, type Sticker } from "./stickers";
import { Chat, type ChatMsg } from "./Chat";

type Pos = Record<string, { x: number; y: number; z: number }>;
type Drag = { id: string; sx: number; sy: number; ox: number; oy: number; moved: boolean; zoom: number };

const RADIUS = { circle: "50%", pill: "999px", square: "28px" } as const;
const PHONE = "(max-width: 1180px)";

const home = (): Pos => Object.fromEntries(STICKERS.map((s, i) => [s.id, { x: s.x, y: s.y, z: i + 1 }]));

/* The top of the home page: a sheet of project stickers and a side panel.
   Hover or tap a sticker to peel it (the panel shows that project); drag one to move it. */
export function Sheet() {
  const [pos, setPos] = useState<Pos>(home);
  const [sel, setSel] = useState<string | null>("imagineart");
  const [dragId, setDragId] = useState<string | null>(null);
  const [landId, setLandId] = useState<string | null>(null);
  const [mag, setMag] = useState<{ id: string | null; x: number; y: number }>({ id: null, x: 0, y: 0 });
  const drag = useRef<Drag | null>(null);
  const top = useRef(STICKERS.length + 1);
  const landTimer = useRef<number | undefined>(undefined);
  const aside = useRef<HTMLElement>(null);
  const [chat, setChat] = useState<ChatMsg[]>([]);

  const peel = useCallback((id: string) => {
    top.current += 1;
    const z = top.current;
    setSel(id);
    setPos((p) => ({ ...p, [id]: { ...p[id], z } }));
  }, []);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      const d = drag.current;
      if (!d) return;
      if (!d.moved && Math.abs(e.clientX - d.sx) + Math.abs(e.clientY - d.sy) > 4) {
        if (window.matchMedia(PHONE).matches) return; // on phones a sticker does not move; the swipe scrolls
        d.moved = true;
        setDragId(d.id);
        setMag({ id: null, x: 0, y: 0 });
      }
      if (!d.moved) return;
      const x = d.ox + (e.clientX - d.sx) / d.zoom;
      const y = d.oy + (e.clientY - d.sy) / d.zoom;
      setPos((p) => ({ ...p, [d.id]: { ...p[d.id], x, y } }));
    };
    const up = (e: PointerEvent) => {
      const d = drag.current;
      drag.current = null;
      if (!d) return;
      if (d.moved) {
        setDragId(null);
        setLandId(d.id);
        window.clearTimeout(landTimer.current);
        landTimer.current = window.setTimeout(() => setLandId(null), 460);
      } else if (e.type === "pointerup") {
        peel(d.id);
        /* On phones the panel sits under the stickers, so bring it into view. */
        if (window.matchMedia(PHONE).matches) aside.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      window.clearTimeout(landTimer.current);
    };
  }, [peel]);

  function down(s: Sticker, e: ReactPointerEvent<HTMLButtonElement>) {
    if (e.button > 0) return;
    const field = e.currentTarget.closest<HTMLElement>(".s-field");
    const zoom = (field && parseFloat(getComputedStyle(field).zoom)) || 1;
    const p = pos[s.id];
    drag.current = { id: s.id, sx: e.clientX, sy: e.clientY, ox: p.x, oy: p.y, moved: false, zoom };
    top.current += 1;
    const z = top.current;
    setPos((q) => ({ ...q, [s.id]: { ...q[s.id], z } }));
  }

  function pull(s: Sticker, e: ReactPointerEvent<HTMLButtonElement>) {
    if (drag.current || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = Math.round((e.clientX - r.left - r.width / 2) * 0.12);
    const y = Math.round((e.clientY - r.top - r.height / 2) * 0.12);
    if (x !== mag.x || y !== mag.y || mag.id !== s.id) setMag({ id: s.id, x, y });
  }

  function key(s: Sticker, e: KeyboardEvent<HTMLButtonElement>) {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); peel(s.id); }
  }

  const shuffle = () => setPos((p) => Object.fromEntries(STICKERS.map((s) => [s.id, {
    x: 30 + Math.round(Math.random() * 780), y: 320 + Math.round(Math.random() * 230), z: p[s.id].z,
  }])));

  const ids = STICKERS.filter((s) => s.id !== "chat").map((s) => s.id); // Prev/Next steps through the work, not the chat
  const step = (by: number) => {
    const i = sel ? ids.indexOf(sel) : -1;
    peel(ids[(i + by + ids.length) % ids.length]);
  };
  const cur = STICKERS.find((s) => s.id === sel);

  return (
    <div className="s-page">
      <div className="s-field">
        <svg className="s-grain" aria-hidden="true">
          <filter id="s-grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" /><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0" /></filter>
          <rect width="100%" height="100%" filter="url(#s-grain)" />
        </svg>

        <header className="s-head s-logo">
          <Link href="/">abdullah<span>.</span></Link>
        </header>
        <div className="s-head s-intro">
          <h1>Hi, I’m Abdullah.</h1>
          <p>Product intern at <b className="s-y">ImagineArt</b>. AI and web developer, Data Science at NUST. Every sticker below is something I built. <b className="s-hover">Hover one to peel it.</b><b className="s-touch">Tap one to open it.</b></p>
        </div>

        <div className="s-head s-stats">
          <div className="s-stats__row">
            <p><b>{PROJECTS.length}</b><span>projects shipped</span></p>
            <p><b>#1<small>/101</small></b><span>Capital Youth Expo</span></p>
            <p><b className="s-y">ImagineArt</b><span>product intern, right now</span></p>
          </div>
          <div className="s-stats__btns">
            <button type="button" className="s-ghostbtn" onClick={shuffle}>Shuffle</button>
            <button type="button" className="s-ghostbtn" onClick={() => setPos(home())}>Tidy up</button>
          </div>
        </div>

        {STICKERS.map((s) => {
          const p = pos[s.id];
          const away = Math.abs(p.x - s.x) + Math.abs(p.y - s.y) > 20;
          return <div key={s.id} className={`s-slot${away ? " is-empty" : ""}`} aria-hidden="true" style={{ left: s.x, top: s.y, width: s.w, height: s.h, borderRadius: RADIUS[s.shape] }} />;
        })}

        <button type="button" className="s-me" aria-label="About Abdullah" onPointerEnter={() => { if (!drag.current) setSel(null); }} onFocus={() => setSel(null)} onClick={() => setSel(null)}>
          <span className="s-me__shadow" aria-hidden="true" />
          <img src="/me-cutout.png" alt="Muhammad Abdullah" width={351} height={560} draggable={false} />
        </button>

        {STICKERS.map((s) => {
          const p = pos[s.id];
          const m = mag.id === s.id ? mag : { x: 0, y: 0 };
          const state = dragId === s.id ? " is-drag" : sel === s.id ? " is-peeled" : landId === s.id ? " is-land" : "";
          const style: CSSProperties = {
            left: p.x, top: p.y, zIndex: p.z, translate: `${m.x}px ${m.y}px`, width: s.w, height: s.h,
            borderRadius: RADIUS[s.shape], background: s.bg, color: s.fg,
          };
          return (
            <button
              key={s.id}
              type="button"
              className={`s-stk${state}`}
              style={style}
              aria-label={s.id === "chat" ? "Ask me anything: open the AI chat" : `Peel ${s.title}`}
              aria-pressed={sel === s.id}
              onPointerDown={(e) => down(s, e)}
              onPointerEnter={(e) => { if (!drag.current && e.pointerType === "mouse" && sel !== s.id) peel(s.id); }}
              onPointerMove={(e) => pull(s, e)}
              onPointerLeave={() => { if (mag.id === s.id) setMag({ id: null, x: 0, y: 0 }); }}
              onFocus={() => { if (!drag.current) peel(s.id); }}
              onKeyDown={(e) => key(s, e)}
            >
              <span className="s-stk__in">
                {s.urdu && <span className="s-stk__urdu" lang="ur">{s.urdu}</span>}
                <span className="s-stk__title" style={{ fontSize: s.fs }}>{s.title}</span>
                {s.glyph && <svg aria-hidden="true" width="64" height="24" viewBox="0 0 64 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d={s.glyph} /></svg>}
                <span className="s-stk__tag" style={{ fontSize: s.tfs ?? 11 }}>{s.tag}</span>
              </span>
            </button>
          );
        })}
      </div>

      <aside ref={aside} className="s-panel" aria-live="polite">
        {cur?.id === "chat" ? <Chat msgs={chat} setMsgs={setChat} back={() => setSel(null)} /> : cur ? <Peeled s={cur} no={ids.indexOf(cur.id) + 1} total={ids.length} back={() => setSel(null)} prev={() => step(-1)} next={() => step(1)} /> : <Intro />}
      </aside>
    </div>
  );
}

function Intro() {
  return (
    <div className="s-pane">
      <p className="s-pane__over">Hello, I’m Abdullah</p>
      <h2 className="s-pane__h">I make things and stick them everywhere.</h2>
      <p className="s-pane__p">AI and web developer. Product intern at ImagineArt, Data Science at NUST. Every sticker on the sheet is something I built or did. Hover over one to peel it. Grab it to move it.</p>
      <div className="s-chips">
        <span className="s-chip">{PROJECTS.length} projects shipped</span>
        <span className="s-chip s-chip--y">1st of 101 teams</span>
        <span className="s-chip s-chip--l">Islamabad</span>
      </div>
      <div className="s-pane__acts">
        <a className="s-btn s-btn--dark" href={`mailto:${EMAIL}`}>Email me</a>
        <a className="s-btn" href={CV} download>CV</a>
        <a className="s-btn" href={LINKEDIN} target="_blank" rel="noreferrer">LinkedIn</a>
      </div>
    </div>
  );
}

function Peeled({ s, no, total, back, prev, next }: { s: Sticker; no: number; total: number; back: () => void; prev: () => void; next: () => void }) {
  const p = projectOf(s);
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <div className="s-pane" key={s.id}>
      <div className="s-pane__top">
        <button type="button" className="s-btn s-btn--sm" onClick={back}>Stick it back</button>
        <span className="s-pane__no">No. {pad(no)} / {pad(total)}</span>
      </div>
      {p?.img
        ? <img className="s-pane__shot" src={`/work/large/${p.img}.webp`} alt={`${p.name} screenshot`} />
        : <div className="s-pane__mock" style={{ background: s.bg, color: s.fg }}>{s.title}</div>}
      <div className="s-pane__name">
        <h2>{p?.name ?? s.title}</h2>
        {s.note && <span>{s.note}</span>}
      </div>
      <p className="s-pane__p s-pane__p--pre">{s.panel}</p>
      <p className="s-pane__stack">{s.stack}</p>
      <div className="s-pane__foot">
        {p
          ? <Link className="s-btn s-btn--dark" href={`/projects/${p.slug}`}>Open case study</Link>
          : <a className="s-btn s-btn--dark" href={CV} download>Download CV</a>}
        <div className="s-pane__nav">
          <button type="button" className="s-btn s-btn--sm" aria-label="Peel the previous sticker" onClick={prev}>Prev</button>
          <button type="button" className="s-btn s-btn--sm s-btn--dark" aria-label="Peel the next sticker" onClick={next}>Next</button>
        </div>
      </div>
    </div>
  );
}
