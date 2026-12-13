import { useEffect, useMemo, useState, type MouseEvent, type ReactNode } from "react";
import { Link } from "wouter";
import { ActivityCalendar } from "react-activity-calendar";
import { AWARDS, CV, EMAIL, GH, JOBS, LINKEDIN, PROJECTS, TOOLS } from "@/site/data";
import { cachedContributions, loadContributions, type Day } from "@/site/contributions";
import { colorOf } from "./stickers";

function Title({ children, tag, color }: { children: ReactNode; tag: string; color: string }) {
  return (
    <div className="s-title">
      <h2>{children}</h2>
      <span className="s-title__tag" style={{ background: color }}>{tag}</span>
    </div>
  );
}

export function ProjectsRow() {
  return (
    <section id="projects" className="s-sec">
      <Title tag={`${PROJECTS.length} of them · scroll sideways`} color="#ffd23f">All projects</Title>
      <div className="s-row" role="region" aria-label="Projects, scroll sideways" tabIndex={0}>
        {PROJECTS.map((p) => {
          const c = colorOf(p);
          return (
            <article key={p.slug} className="s-dot">
              <Link className="s-dot__circle" href={`/projects/${p.slug}`} aria-label={`${p.name} case study`} style={{ background: c.bg, color: c.fg }}>
                {p.img
                  ? <img src={`/work/${p.img}.webp`} alt="" loading="lazy" />
                  : <span>{p.name}</span>}
              </Link>
              <span className="s-dot__kind" style={{ background: c.bg, color: c.fg }}>{p.kind}</span>
              <h3><Link href={`/projects/${p.slug}`}>{p.name}</Link></h3>
              <p>{p.sub}</p>
              {p.award && <p className="s-dot__award">{p.award}</p>}
              <div className="s-dot__links">
                {p.live && <a className="s-pill s-pill--solid" href={p.live} target="_blank" rel="noreferrer">Live</a>}
                {p.repo && <a className="s-pill" href={p.repo} target="_blank" rel="noreferrer">Code</a>}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

/* "ImagineArt (Vyro), Product Intern" becomes the name on the tag and the role under it. */
const splitJob = (name: string) => {
  const i = name.lastIndexOf(", ");
  return i < 0 ? { company: name, role: "" } : { company: name.slice(0, i), role: name.slice(i + 2) };
};

export function Experience() {
  return (
    <section id="experience" className="s-sec">
      <Title tag="name tags" color="#ff8fc7">Where I’ve worked</Title>
      <div className="s-tags">
        {JOBS.map((j, i) => {
          const { company, role } = splitJob(j.name);
          return (
            <article key={j.name} className={`s-tag${i === 0 ? " s-tag--now" : ""}`}>
              <div className="s-tag__band"><p>HELLO</p><p>I worked at</p></div>
              <div className="s-tag__body">
                <p className="s-tag__name">{company}</p>
                {role && <p className="s-tag__role">{role}{i === 0 ? " · current role" : ""}</p>}
                <p className="s-tag__sub">{j.sub}</p>
                <p className="s-tag__date">{j.date}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function Tools() {
  return (
    <section id="tools" className="s-sec">
      <Title tag={`${TOOLS.length} stickers`} color="#c6ff4a">Daily tools</Title>
      <ul className="s-tools">
        {TOOLS.map((t) => (
          <li key={t.name} className="s-tool">
            <img src={`/icons/${t.icon}.svg`} alt="" width={44} height={44} />
            <span>{t.name}</span>
            <small>{t.sub}</small>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* The badge text for each award in data.ts, in the same order, with its colour. */
const BADGES = [
  { big: "1st of 101", sub: "Capital Youth Expo, Innovation Sprint, with Khabardar", bg: "#ffd23f" },
  { big: "BS Data Science", sub: "NUST Islamabad. Algorithms, AI, networks, databases.", bg: "#c6ff4a" },
  { big: "1069 / 1200", sub: "Intermediate (FSc), Punjab College", bg: "#ff8fc7" },
  { big: "District topper", sub: "Matric, District Public School Chakwal. 1059 of 1100.", bg: "#ff9a1f" },
  { big: "3 certificates", sub: "AI Fluency by Anthropic, Forward by McKinsey.org, Intro to AI by IBM", bg: "#ffd23f" },
];

export function Awards() {
  return (
    <section id="awards" className="s-sec">
      <Title tag="gold stars" color="#ffffff">Awards & school</Title>
      <div className="s-badges">
        {AWARDS.map((a, i) => {
          const b = BADGES[i] ?? { big: a.meta, sub: a.sub, bg: "#ffd23f" };
          return (
            <article key={a.title} className="s-badge" style={{ background: b.bg }} aria-label={a.title}>
              <p className="s-badge__big">{b.big}</p>
              <p className="s-badge__sub">{b.sub}</p>
              <p className="s-badge__date">{a.date}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}

/* Empty day, then four steps up to the site's yellow. */
const GH_THEME = { dark: ["#242424", "#5c4f1a", "#8f7a22", "#c7a82e", "#ffd23f"] };
const GH_LABELS = { totalCount: "{{count}} contributions in the last year" };

function tipText(date: string, count: number) {
  const day = new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
  return count === 0 ? `No contributions on ${day}` : `${count} contribution${count === 1 ? "" : "s"} on ${day}`;
}

/* One tooltip for the whole graph: the library's own tooltips put a floating-ui
   instance on each of the ~370 squares, which froze phones for about half a second. */
export function GitHub() {
  const [days, setDays] = useState<Day[] | null>(cachedContributions);
  const [failed, setFailed] = useState(false);
  const [tip, setTip] = useState<{ text: string; x: number; y: number } | null>(null);
  useEffect(() => {
    let live = true;
    loadContributions().then((d) => { if (live) setDays(d); }, () => { if (live) setFailed(true); });
    return () => { live = false; };
  }, []);
  const counts = useMemo(() => new Map(days?.map((d) => [d.date, d.count])), [days]);

  function over(e: MouseEvent<HTMLDivElement>) {
    const date = days && (e.target as Element).getAttribute("data-date");
    if (!date) { setTip(null); return; }
    const sq = (e.target as Element).getBoundingClientRect();
    const box = e.currentTarget.getBoundingClientRect();
    const x = Math.min(Math.max(sq.left + sq.width / 2 - box.left, 100), box.width - 100);
    setTip({ text: tipText(date, counts.get(date) ?? 0), x, y: sq.top - box.top });
  }

  return (
    <section id="github" className="s-sec">
      <Title tag="every day counts" color="#ff9a1f">GitHub</Title>
      <div className="s-gh">
        {failed && !days
          ? <p className="s-gh__err">The contribution graph did not load. It is on my GitHub profile.</p>
          : (
            <div className="s-gh__graph" onMouseOver={over} onMouseLeave={() => setTip(null)}>
              <ActivityCalendar data={days ?? []} loading={!days} colorScheme="dark" theme={GH_THEME} labels={GH_LABELS} blockSize={11} blockMargin={3} blockRadius={3} fontSize={13} />
              {tip && <div className="s-gh__tip" role="tooltip" style={{ left: tip.x, top: tip.y }}>{tip.text}</div>}
            </div>
          )}
        <a className="s-pill s-pill--solid s-gh__more" href={GH} target="_blank" rel="noreferrer">See my GitHub</a>
      </div>
    </section>
  );
}

export function Contact() {
  return (
    <section id="contact" className="s-sec s-sec--last">
      <div className="s-contact">
        <p className="s-contact__hand">last sticker on the sheet</p>
        <h2>Let’s work together.</h2>
        <p className="s-contact__p">Open to internships, freelance work and collaborations. Tell me what you’re building.</p>
        <div className="s-contact__acts">
          <a className="s-btn s-btn--dark s-btn--lg" href={`mailto:${EMAIL}`}>Email me</a>
          <a className="s-btn s-btn--lg" href={LINKEDIN} target="_blank" rel="noreferrer">LinkedIn</a>
          <a className="s-btn s-btn--lg" href={CV} download>Download CV</a>
        </div>
      </div>
      <footer className="s-foot">
        <span>© {new Date().getFullYear()} Muhammad Abdullah</span>
        <span>Made in Islamabad, one sticker at a time.</span>
      </footer>
    </section>
  );
}
