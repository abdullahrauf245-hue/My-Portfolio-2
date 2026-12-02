import { useEffect, useState } from "react";

/* The page is built on the design kit in public/assets (system.css, layout.css, motion.css and their
   scripts). React writes the markup; the kit's scripts run once the markup is in the DOM. */

const EMAIL = "mailto:abdullahrauf245@gmail.com";
const GITHUB = "https://github.com/abdullahrauf245-hue";
const LINKEDIN = "https://www.linkedin.com/in/muhammad-abdullah-84159837b/";
const CV = "/Muhammad_Abdullah_CV.pdf";

const KIT_SCRIPTS = [
  "/assets/system.js",
  "/assets/motion/motion.js",
  "/assets/layout/layout.js",
  "/assets/diagrams/mount.js",
];

function useKitScripts() {
  useEffect(() => {
    const w = window as unknown as { __kitLoaded?: boolean };
    if (w.__kitLoaded) return;
    w.__kitLoaded = true;
    for (const src of KIT_SCRIPTS) {
      const s = document.createElement("script");
      s.type = "module";
      s.src = src;
      document.body.appendChild(s);
    }
  }, []);
}

const Arrow = () => (
  <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
    <path className="m-arrow__stem" d="M1 6h8" />
    <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
  </svg>
);

type Tool = { name: string; icon?: string };
type Project = {
  id: string;
  name: string;
  sub: string;
  chip: string;
  tone: "" | "d-chip--blue" | "d-chip--amber" | "d-chip--grey";
  what: string;
  part: string;
  stack: Tool[];
  repo: string;
  live?: string;
  shot?: string;
  alt: string;
};

const PROJECTS: Project[] = [
  {
    id: "khabardar",
    name: "Khabardar",
    sub: "Flood warnings for single houses",
    chip: "1st of 101",
    tone: "",
    what: "A free website that forecasts flood risk for one house, 7 days ahead, from GloFAS river forecasts at 235 points on 20 rivers.",
    part: "Team of four. I built the voice alerts in Urdu, Sindhi, Punjabi and English and led the pitch.",
    stack: [{ name: "React", icon: "react" }, { name: "Python", icon: "python" }, { name: "Vercel", icon: "vercel" }],
    repo: "https://github.com/abdullahrauf245-hue/sailaab",
    live: "https://khabardar-pk.vercel.app/",
    shot: "/work/khabardar.webp",
    alt: "Khabardar's start screen: flood warnings for your house, not your district, over a map of Pakistan's rivers",
  },
  {
    id: "jarvis",
    name: "Jarvis 2.0",
    sub: "Offline voice assistant",
    chip: "Offline",
    tone: "d-chip--blue",
    what: "A voice and text assistant that runs fully offline, with an agent loop that calls tools for news, weather, files and system control.",
    part: "Built alone: FastAPI backend, Hermes 3 on Ollama, faster-whisper for speech in, Piper for speech out, a Next.js dashboard.",
    stack: [{ name: "FastAPI", icon: "fastapi" }, { name: "Ollama", icon: "ollama" }, { name: "Next.js", icon: "nextjs" }, { name: "Python", icon: "python" }],
    repo: "https://github.com/abdullahrauf245-hue/Jarvis-myversion",
    shot: "/work/jarvis.webp",
    alt: "The Jarvis dashboard: system stats, weather for Chakwal, the voice orb and the conversation panel",
  },
  {
    id: "bodyband",
    name: "Body Band",
    sub: "Heart rate and breath as music",
    chip: "DEV entry",
    tone: "d-chip--amber",
    what: "A desktop app that reads heart rate and breathing live from a webcam and turns them into generative music and visuals.",
    part: "My entry to the Presage SmartSpectra challenge on DEV, November 2026, sent in with its repo, a demo video and a consent flow.",
    stack: [{ name: "JavaScript", icon: "javascript" }, { name: "Presage SmartSpectra" }, { name: "Vercel", icon: "vercel" }],
    repo: "https://github.com/abdullahrauf245-hue/BODY-BAND",
    live: "https://bodyband.vercel.app/",
    shot: "/work/bodyband.webp",
    alt: "Body Band's console: cardiac rate, breath depth and breathing rate channels around a breathing dial",
  },
  {
    id: "intrux",
    name: "IntruX",
    sub: "AI home intrusion detection",
    chip: "Team of 4",
    tone: "d-chip--grey",
    what: "Spots people on home camera feeds with YOLOv8n and hands each incident to an operator with its video evidence.",
    part: "I built the incident history page, the evidence viewer and the operator actions (review, dismiss, escalate), and deployed it on Vercel.",
    stack: [{ name: "Next.js 15", icon: "nextjs" }, { name: "Supabase", icon: "supabase" }, { name: "FastAPI", icon: "fastapi" }, { name: "OpenCV", icon: "opencv" }, { name: "Redis", icon: "redis" }],
    repo: "https://github.com/abdullahrauf245-hue/Zemt-Intrux",
    alt: "An IntruX incident: a person boxed on a camera frame, with the review, dismiss and escalate actions",
  },
  {
    id: "muslimtraders",
    name: "Muslim Traders",
    sub: "Web platform for a PTC distributor",
    chip: "Live",
    tone: "",
    what: "The website of my family's business, a PTC-exclusive distributor in a network of 375+ distributors and 400K+ retail stores.",
    part: "I built the company's web platform and work on its B2B lead generation and distribution.",
    stack: [{ name: "React", icon: "react" }, { name: "Tailwind CSS", icon: "tailwindcss" }, { name: "Vercel", icon: "vercel" }],
    repo: "https://github.com/abdullahrauf245-hue/muslim-traders-2",
    live: "https://muslim-traders.vercel.app/",
    shot: "/work/muslimtraders.webp",
    alt: "Muslim Traders' home page: established 1988 in Chakwal, 375 distributors and 400,000+ retail stores",
  },
  {
    id: "nustevents",
    name: "NUST Events",
    sub: "Events and society portal",
    chip: "Live",
    tone: "",
    what: "An event discovery site for NUST with live filtering and three roles: guest, student and organizer.",
    part: "Built the full stack on a Supabase backend, with role-based access for each kind of user.",
    stack: [{ name: "Supabase", icon: "supabase" }, { name: "Java", icon: "java" }, { name: "PostgreSQL", icon: "postgres" }],
    repo: "https://github.com/abdullahrauf245-hue/Nust-society-and-portal-system-web-page",
    live: "https://nust-pulse.vercel.app/",
    shot: "/work/nustpulse.webp",
    alt: "The NUST Events and Society Portal: event search with a sidebar for overview, upcoming events and portal roles",
  },
  {
    id: "kidney",
    name: "Kidney Transplant DBMS",
    sub: "Database systems course project",
    chip: "16 tables",
    tone: "d-chip--grey",
    what: "A kidney transplant management system on a 16-table relational schema in MySQL and PostgreSQL.",
    part: "JDBC data access objects and a Java Swing GUI, later moved to Supabase with a web front end.",
    stack: [{ name: "Java", icon: "java" }, { name: "MySQL", icon: "mysql" }, { name: "PostgreSQL", icon: "postgres" }, { name: "Supabase", icon: "supabase" }],
    repo: "https://github.com/abdullahrauf245-hue/DBS-SEM2",
    live: "https://kidneymanagement.vercel.app/",
    shot: "/work/kidney.webp",
    alt: "The transplant app: recipients with blood group and HLA types on the left, available donors on the right",
  },
];

function ProjectBrowser() {
  const [openId, setOpenId] = useState(PROJECTS[0].id);
  const p = PROJECTS.find((x) => x.id === openId) ?? PROJECTS[0];
  return (
    <div className="ui app fill" data-ui-pause-host>
      <div className="app__pane app__pane--list">
        <div className="pj-bar"><span className="d-win__dots" aria-hidden="true"><i></i><i></i><i></i></span><span>Projects <b>· {PROJECTS.length}</b></span></div>
        <div className="pj-list" role="tablist" aria-label="Projects" aria-orientation="vertical">
          {PROJECTS.map((x) => (
            <button
              key={x.id}
              className="pj-row"
              role="tab"
              id={`pj-tab-${x.id}`}
              aria-selected={x.id === openId}
              aria-controls="pj-panel"
              tabIndex={x.id === openId ? 0 : -1}
              onClick={() => setOpenId(x.id)}
              onKeyDown={(e) => {
                const i = PROJECTS.findIndex((y) => y.id === openId);
                let n = -1;
                if (e.key === "ArrowDown" || e.key === "ArrowRight") n = (i + 1) % PROJECTS.length;
                if (e.key === "ArrowUp" || e.key === "ArrowLeft") n = (i - 1 + PROJECTS.length) % PROJECTS.length;
                if (n >= 0) {
                  e.preventDefault();
                  setOpenId(PROJECTS[n].id);
                  document.getElementById(`pj-tab-${PROJECTS[n].id}`)?.focus();
                }
              }}
            >
              <span className="pj-row__name">{x.name}</span>
              <span className="pj-row__sub">{x.sub}</span>
              <span className={`d-chip ${x.tone}`}>{x.chip}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="app__pane app__pane--open" id="pj-panel" role="tabpanel" aria-labelledby={`pj-tab-${p.id}`}>
        <div className="pj-bar"><span>Projects / <b>{p.name}</b></span></div>
        <div className="pj-open">
          <div className="pj-open__head">
            <h3>{p.name}</h3>
            <div className="pj-open__links">
              <a className="link" href={p.repo} target="_blank" rel="noreferrer">Read the code</a>
              {p.live && <a className="link" href={p.live} target="_blank" rel="noreferrer">Open the site</a>}
            </div>
          </div>
          <p className="pj-open__what">{p.what} {p.part}</p>
          <div className="pj-stack">
            {p.stack.map((t) => (
              <span key={t.name}>{t.icon && <img src={`/assets/icons/${t.icon}.svg`} alt="" />}{t.name}</span>
            ))}
          </div>
          <div className="pj-shot">
            {p.shot ? (
              <img src={p.shot} alt={p.alt} width={1440} height={900} loading="lazy" />
            ) : (
              <div className="pj-mock" role="img" aria-label={p.alt}>
                <div className="pj-mock__col" aria-hidden="true">
                  <span className="pj-mock__h">Incident history</span>
                  <span className="pj-mock__inc is-on"><b>Person detected</b><small>Back door camera · Needs review</small></span>
                  <span className="pj-mock__inc"><b>Person detected</b><small>Gate camera · Dismissed</small></span>
                  <span className="pj-mock__inc"><b>Person detected</b><small>Garage camera · Escalated</small></span>
                </div>
                <div className="pj-mock__col" aria-hidden="true">
                  <span className="pj-mock__h">Evidence</span>
                  <div className="pj-mock__frame"><div className="pj-mock__box"><span>person</span></div></div>
                  <div className="pj-mock__acts"><span>Review</span><span>Dismiss</span><span className="is-main">Escalate</span></div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const STACK: Tool[] = [
  { name: "Python", icon: "python" }, { name: "C++", icon: "c-plusplus" }, { name: "Java", icon: "java" }, { name: "JavaScript", icon: "javascript" },
  { name: "HTML", icon: "html" }, { name: "CSS", icon: "css" }, { name: "FastAPI", icon: "fastapi" }, { name: "Node.js", icon: "nodejs" },
  { name: "React", icon: "react" }, { name: "Next.js", icon: "nextjs" }, { name: "Tailwind CSS", icon: "tailwindcss" }, { name: "PostgreSQL", icon: "postgres" },
  { name: "MySQL", icon: "mysql" }, { name: "MongoDB", icon: "mongodb" }, { name: "Supabase", icon: "supabase" }, { name: "ChromaDB", icon: "chroma" },
  { name: "Redis", icon: "redis" }, { name: "Ollama", icon: "ollama" }, { name: "OpenCV", icon: "opencv" }, { name: "Git", icon: "git" },
  { name: "GitHub", icon: "github" }, { name: "Vercel", icon: "vercel" }, { name: "Figma", icon: "figma" }, { name: "Groq", icon: "groq" },
];

const RAG_DIAGRAM = JSON.stringify({
  layout: "lanes",
  alt: "A question typed in the React chat goes to the FastAPI service, which finds context in ChromaDB and writes the answer with Ollama, later with Groq.",
  input: { label: "Chat in React", icon: "react", sub: "The question" },
  core: { label: "FastAPI", icon: "fastapi" },
  lanes: [
    { label: "Context found", icon: "chroma", done: true, sub: "ChromaDB" },
    { label: "Answer written", icon: "ollama", done: true, sub: "Ollama, first" },
    { label: "Answer written", icon: "groq", done: true, sub: "Groq, later" },
  ],
});

export default function Home() {
  useKitScripts();
  return (
    <>
      <header className="nav nav--centre">
        <div className="wrap nav__bar">
          <a className="skip-link" href="#top">Skip to content</a>
          <a className="nav__logo" href="#top"><span className="mark" data-mark="ring" aria-hidden="true"></span>Muhammad Abdullah</a>
          <nav className="nav__links" aria-label="Main">
            <div className="nav__item"><a className="nav__link" href="#projects">Projects</a></div>
            <div className="nav__item"><a className="nav__link" href="#khabardar">Khabardar</a></div>
            <div className="nav__item"><a className="nav__link" href="#experience">Experience</a></div>
            <div className="nav__item"><a className="nav__link" href="#stack">Stack</a></div>
            <div className="nav__item"><a className="nav__link" href="#education">Education</a></div>
          </nav>
          <div className="nav__actions">
            <a className="btn btn--primary" href={EMAIL}>Email me</a>
          </div>
          <button className="nav__toggle" type="button" aria-expanded="false" aria-label="Menu">
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 5h14M2 13h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
          </button>
        </div>
      </header>

      <main id="top">
        <section className="hero hero--collage" data-enter aria-labelledby="hero-h">
          <div className="wrap"><div className="hero-text grid hero__grid">
            <div className="hero__text span-5">
              <h1 id="hero-h">Muhammad Abdullah, AI and full-stack developer</h1>
              <p className="hero__lead">Data Science student at NUST Islamabad. I build offline voice assistants, flood warnings for single houses and web platforms with FastAPI, Next.js and Supabase.</p>
              <div className="btn-row">
                <a className="btn btn--primary" href={EMAIL}>Email me<Arrow /></a>
                <a className="btn btn--secondary" href={CV} download="Muhammad_Abdullah_CV.pdf">Download my CV</a>
              </div>
              <p className="hero__proof">Won 1st of 101 teams at the Capital Youth Expo hackathon, December 2026.</p>
            </div>
            <div className="hero__art span-6 start-7" role="img" aria-label="Jarvis 2.0, my offline voice assistant: its dashboard, and a spoken question about the weather in Chakwal answered on the device">
              <div className="ly-piece ly-piece--main d-win d-win--dark" aria-hidden="true">
                <div className="d-win__bar"><span className="d-win__dots"><i></i><i></i><i></i></span><span>Jarvis 2.0 · running offline</span></div>
                <img className="d-win__shot" src="/work/jarvis.webp" alt="" width={1024} height={467} fetchPriority="high" />
              </div>
              <div className="ly-piece ly-piece--note d-card" aria-hidden="true" data-ly-steps="700">
                <div className="d-card__row"><h5>Asked out loud</h5><span className="d-chip" data-step data-step-at="4">Answered</span></div>
                <div className="d-note__line" data-step><i>✓</i><span>Heard <b>“weather in Chakwal”</b></span></div>
                <div className="d-note__line" data-step><i>✓</i><span>Called the <b>weather tool</b> on Hermes 3</span></div>
                <div className="d-note__line" data-step><i>✓</i><span>Spoke the answer with <b>Piper</b></span></div>
              </div>
            </div>
          </div></div>
        </section>

        <section className="section" id="projects" aria-labelledby="projects-h">
          <div className="wrap">
            <div className="grid grid--top">
              <h2 id="projects-h" className="span-5">Seven projects I built and shipped</h2>
              <p className="span-6 start-7 muted">Pick one to see its screen, what I built and its stack. Five run live on Vercel, and all seven have their code on GitHub. <a className="link" href={GITHUB} target="_blank" rel="noreferrer">See my GitHub</a></p>
            </div>
            <ProjectBrowser />
          </div>
        </section>

        <section className="section" id="khabardar" style={{ ["--h" as string]: 2 }} data-moment="pinned-chapters" aria-labelledby="khabardar-h">
          <div className="wrap mo-pc__grid">
            <div className="mo-pc__text">
              <h2 id="khabardar-h">Khabardar warns one house, not a whole district</h2>
              <ol className="mo-pc__steps">
                <li className="mo-pc__step">
                  <h3>Reads river forecasts at 235 points</h3>
                  <p>GloFAS forecasts on 20 rivers in Pakistan, checked for the next 7 days.</p>
                  <figure className="mo-pc__visual"><img src="/work/kd-rivers.webp" alt="Khabardar's map of Pakistan with forecast points along the Indus, Jhelum, Chenab, Ravi and Sutlej" width={1440} height={900} loading="lazy" /></figure>
                </li>
                <li className="mo-pc__step">
                  <h3>Scores 44,000 houses in Nowshera and Dadu</h3>
                  <p>Each mapped building gets its own risk level instead of one warning for the district.</p>
                  <figure className="mo-pc__visual"><img src="/work/kd-houses.webp" alt="Houses in Dadu coloured by flood risk, with flagged and unflagged counts from the 2022 floods" width={1440} height={900} loading="lazy" /></figure>
                </li>
                <li className="mo-pc__step">
                  <h3>Speaks the warning in four languages</h3>
                  <p>I built the voice alerts in Urdu, Sindhi, Punjabi and English for people who can't read, and led the pitch.</p>
                  <figure className="mo-pc__visual"><img src="/work/kd-voice.webp" alt="The danger alert written in Urdu with a button to play it, and tabs for Sindhi, Punjabi and English" width={1440} height={900} loading="lazy" /></figure>
                </li>
              </ol>
            </div>
            <div className="mo-pc__visuals frame"></div>
          </div>
        </section>

        <section className="section" id="experience" aria-labelledby="experience-h">
          <div className="wrap">
            <div className="section-head"><h2 id="experience-h">Internships and work</h2></div>
            <div className="grid grid--top fill">
              <ul className="rows span-6">
                <li><span className="rows__name">Frontend intern, ZEMT Innovations</span><p>React features for an AI chatbot platform that answers from documents, wired to FastAPI services.</p><span className="rows__value muted">Jun to Aug 2026</span></li>
                <li><span className="rows__name">UI/UX intern, FlyRank AI</span><p>Interface designs in Figma and Canva.</p><span className="rows__value muted">May to Jun 2026</span></li>
                <li><span className="rows__name">Dev Weekends Fellowship</span><p>DSA practice, project building and mentorship from industry engineers.</p><span className="rows__value muted">Until Aug 2026</span></li>
                <li><span className="rows__name">Muslim Traders, family business</span><p>B2B lead generation and distribution across 375+ distributors and 400K+ stores.</p><span className="rows__value muted">Ongoing</span></li>
              </ul>
              <div className="panel span-6 start-7" style={{ ["--p-h" as string]: "100%" }}>
                <div className="dg" data-diagram={RAG_DIAGRAM}></div>
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="stack" aria-labelledby="stack-h">
          <div className="wrap">
            <div className="section-head">
              <h2 id="stack-h">Languages and tools I use</h2>
              <p>Python and SQL for data, FastAPI and Next.js for apps, Ollama and OpenCV for the AI parts.</p>
            </div>
            <div className="frame stack-grid">
              {STACK.map((t) => (
                <div key={t.name}>
                  <span className="ic-tile"><img className="ic" src={`/assets/icons/${t.icon}.svg`} alt="" /></span>
                  <span className="t-label">{t.name}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="education" aria-labelledby="education-h">
          <div className="wrap">
            <div className="section-head"><h2 id="education-h">Education and awards</h2></div>
            <div className="grid grid--top fill">
              <ul className="rows span-6">
                <li><span className="rows__name">BS Data Science, NUST Islamabad<small>Algorithms, AI, networks, security, databases</small></span><span className="rows__value muted">2025 to 2029</span></li>
                <li><span className="rows__name">Intermediate, Punjab College Chakwal<small>1069 out of 1200</small></span><span className="rows__value muted">2023 to 2025</span></li>
                <li><span className="rows__name">Matriculation, District Public School Chakwal<small>1059 out of 1100, district topper</small></span><span className="rows__value muted">2023</span></li>
                <li><span className="rows__name">Winner, Capital Youth Expo hackathon<small>1st of 101 teams, Innovation Sprint</small></span><span className="rows__value muted">Dec 2026</span></li>
                <li><span className="rows__name">AI Fluency: Framework and Foundations<small>Anthropic</small></span><span className="rows__value muted">Apr 2026</span></li>
                <li><span className="rows__name">Forward, McKinsey.org; Introduction to AI, IBM<small>Certificates</small></span><span className="rows__value muted">Jun 2026</span></li>
              </ul>
              <figure className="portrait span-6 start-7"><img src="/work/portrait.webp" alt="Muhammad Abdullah outdoors in a black jacket and headphones, giving a thumbs up" width={702} height={719} loading="lazy" /></figure>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer closing footer--dark ground-inverse" id="contact" aria-labelledby="close-h">
        <div className="wrap">
          <div className="closing__cta close--type">
            <div className="section-head">
              <h2 id="close-h">Write to me about an internship or project</h2>
              <p className="t-small muted">abdullahrauf245@gmail.com · Islamabad, Pakistan</p>
            </div>
            <a className="btn btn--primary btn--xl btn--wide" href={EMAIL}>Email me<Arrow /></a>
          </div>
          <div className="closing__links">
            <div className="grid">
              <div className="span-6 stack-4">
                <a className="nav__logo footer__mark" href="#top"><span className="mark" data-mark="ring" aria-hidden="true"></span>Muhammad Abdullah</a>
                <p className="footer__lede">Data Science at NUST. AI and full-stack projects, built and shipped.</p>
              </div>
              <div className="span-2 footer__col"><h3>Work</h3><ul><li><a href="#projects">Projects</a></li><li><a href="#khabardar">Khabardar</a></li><li><a href="#experience">Experience</a></li></ul></div>
              <div className="span-2 footer__col"><h3>About</h3><ul><li><a href="#stack">Stack</a></li><li><a href="#education">Education</a></li><li><a href={CV} download="Muhammad_Abdullah_CV.pdf">CV (PDF)</a></li></ul></div>
              <div className="span-2 footer__col"><h3>Elsewhere</h3><ul><li><a href={GITHUB} target="_blank" rel="noreferrer">GitHub</a></li><li><a href={LINKEDIN} target="_blank" rel="noreferrer">LinkedIn</a></li></ul></div>
            </div>
            <div className="footer__legal">
              <span>&copy; 2026 Muhammad Abdullah</span>
              <span>Product names and logos are trademarks of their owners</span>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
