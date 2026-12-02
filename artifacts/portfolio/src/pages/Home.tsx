import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowRight, ArrowUpRight, Briefcase, FileText, Flame, Folder, Home as HomeIcon,
  Layers, LayoutTemplate, Mail, Trophy, Wrench,
} from "lucide-react";
import { SiGithub } from "react-icons/si";
import { FaLinkedin } from "react-icons/fa";
import "../folio.css";

const GH = "https://github.com/abdullahrauf245-hue";
const LINKEDIN = "https://www.linkedin.com/in/muhammad-abdullah-84159837b/";
const EMAIL = "abdullahrauf245@gmail.com";
const CV = "/Muhammad_Abdullah_CV.pdf";

const NAV = [
  { href: "#home", label: "Home", Icon: HomeIcon },
  { href: "#projects", label: "Projects", Icon: Folder },
  { href: "#experience", label: "Experience", Icon: Briefcase },
  { href: "#tools", label: "Tools", Icon: Wrench },
  { href: "#awards", label: "Awards", Icon: Trophy },
];

const PROJECTS = [
  { name: "Khabardar", sub: "Flood warnings for your house, not your district. 1st of 101 teams, Capital Youth Expo", img: "khabardar", href: "https://khabardar-pk.vercel.app" },
  { name: "Jarvis 2.0", sub: "Fully offline AI voice assistant with tool calling, face unlock and a Next.js HUD", img: "jarvis", href: `${GH}/Jarvis-myversion` },
  { name: "Body Band", sub: "Music from your heartbeat and breath, read through a webcam", img: "bodyband", href: "https://bodyband.vercel.app" },
  { name: "IntruX", sub: "AI home intrusion detection: YOLOv8 on camera feeds with an operator dashboard", img: "", href: `${GH}/Zemt-Intrux` },
  { name: "Muslim Traders", sub: "Website for a PTC distributorship in Chakwal", img: "muslimtraders", href: "https://muslim-traders.vercel.app" },
  { name: "NUST Pulse", sub: "Events and society discovery platform for NUST students", img: "nustpulse", href: "https://nust-pulse.vercel.app" },
  { name: "Kidney Transplant DBMS", sub: "Donor and patient records on a 16-table database", img: "kidney", href: "https://kidneymanagement.vercel.app" },
];

const JOBS = [
  { name: "ZEMT, Frontend Intern", sub: "Built React features for an AI chatbot platform that answers from documents, wired to FastAPI services.", date: "Jun 2026 - Aug 2026" },
  { name: "FlyRank, UI/UX Intern", sub: "Designed interfaces in Figma and Canva.", date: "May 2026 - Jun 2026" },
  { name: "Dev Weekends Fellowship", sub: "DSA practice, project building and mentorship from industry engineers.", date: "Until Aug 2026" },
  { name: "Muslim Traders", sub: "B2B lead generation and distribution across 375+ distributors and 400K+ stores.", date: "Family business, ongoing" },
];

const TOOLS = [
  { name: "Python", sub: "Language", icon: "python" },
  { name: "React", sub: "UI library", icon: "react" },
  { name: "Next.js", sub: "React framework", icon: "nextjs" },
  { name: "FastAPI", sub: "Python APIs", icon: "fastapi" },
  { name: "Supabase", sub: "Backend and auth", icon: "supabase" },
  { name: "PostgreSQL", sub: "Database", icon: "postgres" },
  { name: "MongoDB", sub: "Document database", icon: "mongodb" },
  { name: "Ollama", sub: "Local LLMs", icon: "ollama" },
  { name: "ChromaDB", sub: "Vector store", icon: "chroma" },
  { name: "OpenCV", sub: "Computer vision", icon: "opencv" },
  { name: "GitHub", sub: "Code and CI", icon: "github" },
  { name: "Figma", sub: "Design tool", icon: "figma" },
];

const AWARDS = [
  { title: "Won 1st of 101 teams at the Capital Youth Expo", sub: "Khabardar, a flood warning site that scores single houses from river forecasts, won the Innovation Sprint.", date: "Dec 2026", meta: "Hackathon" },
  { title: "BS Data Science, NUST Islamabad", sub: "Algorithms, AI, networks, security and databases.", date: "2025 - 2029", meta: "Degree" },
  { title: "Intermediate, Punjab College", sub: "Scored 1069 out of 1200.", date: "2023 - 2025", meta: "FSc" },
  { title: "Matriculation, District Public School Chakwal", sub: "Scored 1059 out of 1100 and topped the district.", date: "2023", meta: "District topper" },
  { title: "AI Fluency, Forward and Intro to AI", sub: "AI Fluency: Framework and Foundations by Anthropic, Forward by McKinsey.org, and Introduction to AI by IBM.", date: "Apr - Jun 2026", meta: "Certificates" },
];

function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>(".f-in");
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

function Heading({ top, dim }: { top: string; dim: string }) {
  return <h2 className="f-h f-in"><span>{top}</span><span className="dim">{dim}</span></h2>;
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
    <form className="f-form f-in" onSubmit={onSubmit}>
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

/* IntruX has no screenshot yet: a small detection log stands in. */
function IntruxThumb() {
  return (
    <div className="f-intrux" aria-hidden="true">
      <div style={{ color: "#c5ff41" }}>intrux ▸ live</div>
      <div>cam-02 · yolov8</div>
      <div style={{ color: "#f46c38" }}>person at gate</div>
      <div>conf 0.94</div>
      <div>alert sent ✓</div>
    </div>
  );
}

export default function Home() {
  useReveal();
  useEffect(() => { document.title = "Muhammad Abdullah, AI and full-stack developer"; }, []);

  return (
    <div className="folio" id="home">
      <header className="f-nav-wrap">
        <nav className="f-nav" aria-label="Sections">
          {NAV.map(({ href, label, Icon }) => (
            <a key={href} href={href} aria-label={label}><Icon strokeWidth={2} /><span className="f-tip" aria-hidden="true">{label}</span></a>
          ))}
        </nav>
      </header>

      <div className="f-page">
        <aside className="f-left f-in">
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
            <p className="f-card__bio">A Data Science student at NUST who builds AI and full-stack products.</p>
            <div className="f-card__social">
              <a href={GH} target="_blank" rel="noreferrer" aria-label="GitHub"><SiGithub /></a>
              <a href={LINKEDIN} target="_blank" rel="noreferrer" aria-label="LinkedIn"><FaLinkedin /></a>
              <a href={`mailto:${EMAIL}`} aria-label="Email"><Mail /></a>
              <a href={CV} target="_blank" rel="noreferrer" aria-label="CV"><FileText /></a>
            </div>
          </div>
        </aside>

        <main className="f-right">
          <section className="f-hero">
            <h1 className="f-h f-in"><span>AI &amp; Web</span><span className="dim">Developer</span></h1>
            <p className="f-lead f-in">Data Science student at NUST Islamabad. I build offline voice assistants, flood warnings for single houses and web platforms with FastAPI, Next.js and Supabase.</p>
            <div className="f-stats f-in">
              <div className="f-stat"><b>+7</b><span>Projects</span><span>shipped</span></div>
              <div className="f-stat"><b>+2</b><span>Internships</span><span>done</span></div>
              <div className="f-stat"><b>#1</b><span>Of 101</span><span>teams</span></div>
            </div>
            <div className="f-tiles f-in">
              <a className="f-tile f-tile--orange" href="#projects">
                <svg className="f-tile__bg" viewBox="0 0 300 240" preserveAspectRatio="none" fill="none" aria-hidden="true">
                  <path d="M-10 225 C 80 180, 120 230, 180 150 C 230 80, 200 20, 310 30" stroke="rgba(202,89,46,0.45)" strokeWidth="5" />
                  <path d="M120 -10 C 140 60, 230 60, 310 120" stroke="rgba(202,89,46,0.45)" strokeWidth="5" />
                </svg>
                <Layers className="f-tile__icon" strokeWidth={1.6} />
                <p className="f-tile__title">AI agents, RAG, voice assistants</p>
                <span className="f-tile__go" aria-hidden="true"><ArrowRight /></span>
              </a>
              <a className="f-tile f-tile--lime" href="#tools">
                <svg className="f-tile__bg" viewBox="0 0 366 240" preserveAspectRatio="none" fill="none" aria-hidden="true">
                  <path d="M20 -5 L0 120 L80 50 L105 160 L190 55 L215 160 L265 105 L285 245 L366 110" stroke="rgba(108,227,182,0.55)" strokeWidth="5" strokeLinejoin="round" />
                </svg>
                <LayoutTemplate className="f-tile__icon" strokeWidth={1.6} />
                <p className="f-tile__title">React, Next.js, FastAPI, Supabase</p>
                <span className="f-tile__go" aria-hidden="true"><ArrowRight /></span>
              </a>
            </div>
          </section>

          <section className="f-sec" id="projects">
            <Heading top="Recent" dim="Projects" />
            <div className="f-list">
              {PROJECTS.map((p) => (
                <a key={p.name} className="f-row f-in" href={p.href} target="_blank" rel="noreferrer">
                  <div className="f-row__thumb">{p.img ? <img src={`/work/${p.img}.webp`} alt="" loading="lazy" /> : <IntruxThumb />}</div>
                  <div><h3 className="f-row__name">{p.name}</h3><p className="f-row__sub">{p.sub}</p></div>
                  <ArrowUpRight className="f-row__arrow" aria-hidden="true" />
                </a>
              ))}
            </div>
          </section>

          <section className="f-sec" id="experience">
            <Heading top="Work &" dim="Experience" />
            <div className="f-list">
              {JOBS.map((j) => (
                <a key={j.name} className="f-row f-job f-in" href={LINKEDIN} target="_blank" rel="noreferrer">
                  <h3 className="f-row__name">{j.name}</h3>
                  <p className="f-row__sub">{j.sub}</p>
                  <p className="f-job__date">{j.date}</p>
                  <ArrowUpRight className="f-row__arrow" aria-hidden="true" />
                </a>
              ))}
            </div>
          </section>

          <section className="f-sec" id="tools">
            <Heading top="Daily" dim="Tools" />
            <div className="f-tools">
              {TOOLS.map((t) => (
                <div key={t.name} className="f-tool f-in">
                  <span className="f-tool__icon"><img src={`/icons/${t.icon}.svg`} alt="" width={34} height={34} loading="lazy" /></span>
                  <div><p className="f-tool__name">{t.name}</p><p className="f-tool__sub">{t.sub}</p></div>
                </div>
              ))}
            </div>
          </section>

          <section className="f-sec" id="awards">
            <Heading top="Awards &" dim="Education" />
            <div className="f-list">
              {AWARDS.map((a) => (
                <article key={a.title} className="f-row f-post f-in">
                  <h3 className="f-post__title">{a.title}</h3>
                  <p className="f-row__sub">{a.sub}</p>
                  <div className="f-post__meta"><span>{a.date}</span><span>{a.meta}</span></div>
                </article>
              ))}
            </div>
          </section>

          <section className="f-sec" id="contact">
            <Heading top="Let's work" dim="Together" />
            <ContactForm />
          </section>
        </main>
      </div>

      <footer className="f-foot">
        Built by <a href={GH} target="_blank" rel="noreferrer">Muhammad Abdullah</a> | Hosted on <a href="https://vercel.com" target="_blank" rel="noreferrer">Vercel</a>
      </footer>
    </div>
  );
}
