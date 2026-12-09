import { useEffect, useLayoutEffect, useMemo, useRef, useState, type FormEvent, type MouseEvent, type ReactNode, type RefObject } from "react";
import { Link, useLocation } from "wouter";
import { ArrowRight, ArrowUpRight, Download, FileText, Flame, Mail, X } from "lucide-react";
import { SiGithub } from "react-icons/si";
import { FaLinkedin } from "react-icons/fa";
import { ActivityCalendar } from "react-activity-calendar";
import "../folio.css";
import { AWARDS, CV, EMAIL, GH, JOBS, LINKEDIN, NAV, PROJECTS, TOOLS, type Project } from "./data";
import { cachedContributions, loadContributions, type Day } from "./contributions";

export function usePageTitle(title: string) {
  useEffect(() => { document.title = title; }, [title]);
}

/* Fades in each .f-in element as it scrolls into view. It watches the page for
   .f-in elements as they are added, instead of looking once per page change:
   after the browser's back button the new page arrives a render after the URL
   changes, and the graph's error message replaces the graph later still. */
function useReveal(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const page = root.current;
    if (!page) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
    );
    const hidden = (node: Node, fn: (el: Element) => void) => {
      if (!(node instanceof Element)) return;
      if (node.matches(".f-in:not(.is-in)")) fn(node);
      node.querySelectorAll(".f-in:not(.is-in)").forEach(fn);
    };
    hidden(page, (el) => io.observe(el));
    const mo = new MutationObserver((records) => records.forEach((r) => {
      r.removedNodes.forEach((n) => hidden(n, (el) => io.unobserve(el)));
      r.addedNodes.forEach((n) => hidden(n, (el) => io.observe(el)));
    }));
    mo.observe(page, { childList: true, subtree: true });
    return () => { mo.disconnect(); io.disconnect(); };
  }, [root]);
}

/* A new page starts at the top; the first load keeps the browser's own scroll position. */
function useScrollTopOnChange(key: string) {
  const first = useRef(true);
  useLayoutEffect(() => {
    if (first.current) { first.current = false; return; }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [key]);
}

export function Layout({ children }: { children: ReactNode }) {
  const [path] = useLocation();
  const root = useRef<HTMLDivElement>(null);
  useScrollTopOnChange(path);
  useReveal(root);
  /* The projects list and each project's page have no profile card; their content is centred.
     The list also runs edge to edge, so its sideways row can use the whole screen. */
  const centred = path === "/projects" || path.startsWith("/projects/");
  const wide = path === "/projects";

  return (
    <div ref={root} className={path === "/" ? "folio folio--home" : centred ? `folio folio--sub folio--centred${wide ? " folio--wide" : ""}` : "folio folio--sub"}>
      <header className="f-nav-wrap">
        <nav className="f-nav" aria-label="Pages">
          {NAV.map(({ href, label, Icon, keep }) => {
            const here = path === href;
            const inside = here || (href !== "/" && path.startsWith(`${href}/`));
            return (
            <Link key={href} href={href} aria-current={here ? "page" : undefined} className={[inside && "is-active", keep && "is-kept"].filter(Boolean).join(" ") || undefined}>
              <Icon strokeWidth={2} aria-hidden="true" /><span className="f-nav__label">{label}</span>
            </Link>
            );
          })}
        </nav>
      </header>

      <div className="f-page">
        {!centred && <aside className="f-left f-in">
          <div className="f-card">
            <svg className="f-card__arc f-card__arc--top" viewBox="0 0 194 100" fill="none" aria-hidden="true">
              <path d="M2 30 C 40 105, 140 110, 192 2" stroke="#f46c38" strokeWidth="3.5" strokeDasharray="7 7" strokeLinecap="round" />
            </svg>
            <div className="f-card__photo"><img src="/me.webp" alt="Muhammad Abdullah" width={720} height={900} /></div>
            <p className="f-card__name">Muhammad Abdullah</p>
            <div className="f-card__badge" aria-hidden="true">
              <svg className="f-card__arc f-card__arc--low" viewBox="0 0 240 140" fill="none">
                <path d="M206 66 C 160 106, 90 124, 0 132" stroke="#f46c38" strokeWidth="3.5" strokeDasharray="7 7" strokeLinecap="round" />
              </svg>
              <Flame fill="currentColor" style={{ position: "relative" }} />
            </div>
            <p className="f-card__bio">Based in Islamabad. Open to internships, freelance work and collaborations.</p>
            <div className="f-card__social">
              <a href={GH} target="_blank" rel="noreferrer" aria-label="GitHub"><SiGithub /></a>
              <a href={LINKEDIN} target="_blank" rel="noreferrer" aria-label="LinkedIn"><FaLinkedin /></a>
              <a href={`mailto:${EMAIL}`} aria-label="Email"><Mail /></a>
              <a href={CV} target="_blank" rel="noreferrer" aria-label="CV"><FileText /></a>
            </div>
          </div>
        </aside>}

        <main className="f-right">{children}</main>
      </div>

      <footer className="f-foot">
        © 2026 <a href={GH} target="_blank" rel="noreferrer">Muhammad Abdullah</a>
      </footer>
    </div>
  );
}

export function Heading({ top, dim }: { top: string; dim: string }) {
  return <h2 className="f-h f-in"><span>{top}</span><span className="dim">{dim}</span></h2>;
}

function MoreLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link className="f-more f-in" href={href}>{children} <ArrowRight aria-hidden="true" /></Link>;
}

/* Projects with no screenshot get a small text mock in the thumbnail. */
export function Thumb({ p, large = false }: { p: Project; large?: boolean }) {
  if (p.img && large) return <img src={`/work/large/${p.img}.webp`} alt={`${p.name} screenshot`} width={1440} height={900} />;
  if (p.img) return <img src={`/work/${p.img}.webp`} alt="" loading="lazy" />;
  if (p.mock === "whatsapp") {
    return (
      <div className="f-mock" aria-hidden="true">
        <div style={{ color: "#25d366" }}>scheduler ▸ queue</div>
        <div>09:00 · daily</div>
        <div style={{ color: "#fff" }}>Hi {"{name}"}, standup in 10</div>
        <div>to: Team (12)</div>
        <div style={{ color: "#25d366" }}>sent ✓✓</div>
      </div>
    );
  }
  return (
    <div className="f-mock" aria-hidden="true">
      <div style={{ color: "#c5ff41" }}>intrux ▸ live</div>
      <div>cam-02 · yolov8</div>
      <div style={{ color: "#f46c38" }}>person at gate</div>
      <div>conf 0.94</div>
      <div>alert sent ✓</div>
    </div>
  );
}

export function ProjectsSection({ limit }: { limit?: number }) {
  const items = limit ? PROJECTS.slice(0, limit) : PROJECTS;
  return (
    <section className="f-sec" id="projects">
      <Heading top="Recent" dim="Projects" />
      <div className="f-list">
        {items.map((p) => (
          <Link key={p.slug} className="f-row f-in" href={`/projects/${p.slug}`}>
            <div className="f-row__thumb"><Thumb p={p} /></div>
            <div className="f-row__body"><h3 className="f-row__name">{p.name}</h3><p className="f-row__sub">{p.sub}</p>{p.award && <p className="f-row__win">{p.award}</p>}<span className="f-row__cta">View case study</span></div>
            <ArrowUpRight className="f-row__arrow" aria-hidden="true" />
          </Link>
        ))}
      </div>
      {limit && <MoreLink href="/projects">All {PROJECTS.length} projects</MoreLink>}
    </section>
  );
}

export function ExperienceSection({ limit }: { limit?: number }) {
  const items = limit ? JOBS.slice(0, limit) : JOBS;
  return (
    <section className="f-sec" id="experience">
      <Heading top="Work &" dim="Experience" />
      <div className="f-list">
        {items.map((j) => (
          <a key={j.name} className="f-row f-job f-in" href={LINKEDIN} target="_blank" rel="noreferrer">
            <h3 className="f-row__name">{j.name}</h3>
            <p className="f-row__sub">{j.sub}</p>
            <p className="f-job__date">{j.date}</p>
            <ArrowUpRight className="f-row__arrow" aria-hidden="true" />
          </a>
        ))}
      </div>
      {limit && <MoreLink href="/experience">All experience</MoreLink>}
    </section>
  );
}

export function ToolsSection({ limit }: { limit?: number }) {
  const items = limit ? TOOLS.slice(0, limit) : TOOLS;
  return (
    <section className="f-sec" id="tools">
      <Heading top="Daily" dim="Tools" />
      <div className="f-tools">
        {items.map((t) => (
          <div key={t.name} className="f-tool f-in">
            <span className="f-tool__icon"><img src={`/icons/${t.icon}.svg`} alt="" width={34} height={34} loading="lazy" /></span>
            <div><p className="f-tool__name">{t.name}</p><p className="f-tool__sub">{t.sub}</p></div>
          </div>
        ))}
      </div>
      {limit && <MoreLink href="/tools">All {TOOLS.length} tools</MoreLink>}
    </section>
  );
}

export function AwardsSection({ limit }: { limit?: number }) {
  const items = limit ? AWARDS.slice(0, limit) : AWARDS;
  return (
    <section className="f-sec" id="awards">
      <Heading top="Awards &" dim="Education" />
      <div className="f-list">
        {items.map((a) => (
          <article key={a.title} className="f-row f-post f-in">
            <h3 className="f-post__title">{a.title}</h3>
            <p className="f-row__sub">{a.sub}</p>
            <div className="f-post__meta"><span>{a.date}</span><span>{a.meta}</span></div>
          </article>
        ))}
      </div>
      {limit && <MoreLink href="/awards">All awards and education</MoreLink>}
    </section>
  );
}

function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "err">("idle");
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const d = new FormData(form);
    setStatus("sending");
    try {
      const res = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service_id: "service_m0jpia6",
          template_id: "template_9l21rmj",
          user_id: "MK-HLtehHL5oDyY0H",
          template_params: {
            name: d.get("name"),
            email: d.get("email"),
            message: `[${d.get("topic") || "General"}] ${d.get("message")}`,
            title: "Portfolio Contact",
          },
        }),
      });
      if (!res.ok) throw new Error(await res.text());
      setStatus("ok");
      form.reset();
    } catch {
      setStatus("err");
    }
  }
  return (
    <form className="f-form" onSubmit={onSubmit}>
      <div className="f-field"><label htmlFor="f-name">Name</label><input id="f-name" name="name" placeholder="Your Name" required /></div>
      <div className="f-field"><label htmlFor="f-email">Email</label><input id="f-email" name="email" type="email" placeholder="Your@email.com" required /></div>
      <div className="f-field f-field--wide">
        <label htmlFor="f-topic">Topic</label>
        <select id="f-topic" name="topic" defaultValue="">
          <option value="" disabled>Select…</option>
          <option>Internship</option>
          <option>Freelance project</option>
          <option>Collaboration</option>
          <option>Something else</option>
        </select>
      </div>
      <div className="f-field f-field--wide"><label htmlFor="f-msg">Message</label><textarea id="f-msg" name="message" placeholder="Message" required /></div>
      <button className="f-submit" type="submit" disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Submit"}</button>
      {status === "ok" && <p className="f-status f-status--ok" role="status">Thanks, your message is on its way. I will reply by email.</p>}
      {status === "err" && <p className="f-status f-status--err" role="status">That did not send. Email me at <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>}
    </form>
  );
}

/* "Let's work together": Email me opens the message form in a popup; LinkedIn and the CV are plain links. */
export function ContactSection() {
  const dialog = useRef<HTMLDialogElement>(null);
  const pressedOutside = useRef(false);
  return (
    <section className="f-sec" id="contact">
      <Heading top="Let's work" dim="Together" />
      <div className="f-actions f-contact f-in">
        <button type="button" className="f-btn f-btn--solid" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
          <Mail aria-hidden="true" /> Email me
        </button>
        <a className="f-btn" href={LINKEDIN} target="_blank" rel="noreferrer"><FaLinkedin aria-hidden="true" /> LinkedIn</a>
        <a className="f-btn" href={CV} download><Download aria-hidden="true" /> Download CV</a>
      </div>
      {/* A click on the dimmed page closes the popup, but only if the press started there too:
          selecting text in the form and letting go outside it keeps the message. */}
      <dialog
        ref={dialog}
        className="f-dialog"
        aria-labelledby="f-dialog-title"
        onPointerDown={(e) => { pressedOutside.current = e.target === e.currentTarget; }}
        onClick={(e) => { if (pressedOutside.current && e.target === e.currentTarget) e.currentTarget.close(); }}
      >
        <div className="f-dialog__box">
          <div className="f-dialog__head">
            <h2 id="f-dialog-title" className="f-dialog__title">Send me a message</h2>
            <button type="button" className="f-dialog__close" aria-label="Close" onClick={() => dialog.current?.close()}><X aria-hidden="true" /></button>
          </div>
          <ContactForm />
        </div>
      </dialog>
    </section>
  );
}

/* Empty day, then four steps up to the site's orange. */
const GH_THEME = { dark: ["#2a2523", "#5c2f1f", "#8f3f22", "#c4542b", "#f46c38"] };
const GH_LABELS = { totalCount: "{{count}} contributions in the last year" };

function tipText(date: string, count: number) {
  const day = new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
  if (count === 0) return `No contributions on ${day}`;
  return `${count} contribution${count === 1 ? "" : "s"} on ${day}`;
}

/* Draws the saved graph at once if there is one, then swaps in fresh data when it arrives. */
function useContributions() {
  const [days, setDays] = useState<Day[] | null>(cachedContributions);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    loadContributions().then((d) => { if (live) setDays(d); }, () => { if (live) setFailed(true); });
    return () => { live = false; };
  }, []);
  return { days, failed };
}

/* One tooltip for the whole graph. The library's own tooltips mount a floating-ui
   instance on each of the ~370 squares, which froze the page for about half a second on phones. */
function ContributionGraph() {
  const { days, failed } = useContributions();
  const counts = useMemo(() => new Map(days?.map((d) => [d.date, d.count])), [days]);
  const [tip, setTip] = useState<{ text: string; x: number; y: number } | null>(null);

  function onOver(e: MouseEvent<HTMLDivElement>) {
    const date = days && (e.target as Element).getAttribute("data-date");
    if (!date) { setTip(null); return; }
    const square = (e.target as Element).getBoundingClientRect();
    const box = e.currentTarget.getBoundingClientRect();
    const x = Math.min(Math.max(square.left + square.width / 2 - box.left, 100), box.width - 100);
    setTip({ text: tipText(date, counts.get(date) ?? 0), x, y: square.top - box.top });
  }

  if (failed && !days) {
    return <p className="f-gh f-gh__err f-in">The contribution graph did not load. It is on my GitHub profile.</p>;
  }
  return (
    <div className="f-gh f-in" onMouseOver={onOver} onMouseLeave={() => setTip(null)}>
      <ActivityCalendar
        data={days ?? []}
        loading={!days}
        colorScheme="dark"
        theme={GH_THEME}
        labels={GH_LABELS}
        blockSize={10}
        blockMargin={3}
        blockRadius={2}
        fontSize={13}
      />
      {tip && <div className="f-gh__tip" role="tooltip" style={{ left: tip.x, top: tip.y }}>{tip.text}</div>}
    </div>
  );
}

export function GitHubSection() {
  return (
    <section className="f-sec" id="github">
      <Heading top="GitHub" dim="Activity" />
      <ContributionGraph />
      <a className="f-more f-in" href={GH} target="_blank" rel="noreferrer">
        See my profile on GitHub <ArrowUpRight aria-hidden="true" />
      </a>
    </section>
  );
}
