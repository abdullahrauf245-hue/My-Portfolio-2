import { Briefcase, Folder, Home as HomeIcon, Trophy, Wrench } from "lucide-react";

/* The live site. Link previews (og:image and og:url) need full addresses, so they are built from this. */
export const SITE_HOST = "abdullahrauf.dev";
export const SITE_URL = `https://${SITE_HOST}`;

export const GH_USER = "abdullahrauf245-hue";
export const GH = `https://github.com/${GH_USER}`;
export const LINKEDIN = "https://www.linkedin.com/in/muhammad-abdullah-84159837b/";
export const EMAIL = "abdullahrauf245@gmail.com";
export const CV = "/Muhammad_Abdullah_CV.pdf";

/* keep: the label stays visible on phones too; the others show their label from tablet width up. */
export const NAV = [
  { href: "/", label: "Home", Icon: HomeIcon },
  { href: "/projects", label: "Projects", Icon: Folder, keep: true },
  { href: "/experience", label: "Experience", Icon: Briefcase, keep: true },
  { href: "/tools", label: "Tools", Icon: Wrench },
  { href: "/awards", label: "Awards", Icon: Trophy },
];

/* One project and its page at /projects/<slug>.
   kind: the grey second line of the page title. sub: the one line shown in lists.
   img: a screenshot in public/work (public/work/large holds the bigger copy for the page).
   mock: a text thumbnail for projects with no screenshot.
   caption: one line under the screenshot on the project's page, saying what it shows.
   play: live is a game, so its button says "Play the game".
   team: built with classmates. role: what I did on it.
   ai: the project itself runs an AI model. The chat calls only these AI projects (api/chat.ts). */
export type Project = {
  slug: string;
  name: string;
  kind: string;
  sub: string;
  about: string;
  role?: string;
  caption?: string;
  points?: string[];
  team?: boolean;
  ai?: boolean;
  course?: string;
  award?: string;
  stack: string[];
  live?: string;
  play?: boolean;
  demo?: string;
  repo?: string;
  img?: string;
  mock?: "intrux" | "whatsapp";
  featured?: boolean;
};
export type Job = { name: string; sub: string; date: string };
export type Tool = { name: string; sub: string; icon: string };
export type Award = { title: string; sub: string; date: string; meta: string };

export const PROJECTS: Project[] = [
  {
    slug: "khabardar", name: "Khabardar", kind: "Flood alerts",
    sub: "Flood warnings for your house, not your district",
    about: "In 2022, floods covered a third of Pakistan, and the warnings people got were district-wide bulletins in English. Khabardar tells one family whether their own house is at risk over the next 7 days and why, on a simple map and in a voice note in their own language.",
    role: "The voice side and the pitch: the alert voice notes, the alert text in Urdu, Sindhi, Punjabi and English, the pitch deck and the demo video.",
    points: [
      "Gives one answer for any spot in Pakistan (Safe, Watch, Warning or Danger) from river forecasts at 235 river points, heavy-rain forecasts and flash-flood risk on steep ground",
      "Scores each of the 44,000 buildings in Nowshera and Dadu on its own",
      "In a replay of the 2022 floods, it raised a warning for Dadu 10 days before the flood peaked there",
      "Speaks the warning as a short voice note that says what to do now",
      "Has a second tab with the smog (PM2.5) forecast",
    ],
    team: true, award: "1st of 101 teams, Capital Youth Expo",
    stack: ["React", "Vite", "MapLibre", "Python", "Vercel functions", "Open-Meteo flood API"],
    live: "https://khabardar-pk.vercel.app", demo: "https://www.youtube.com/watch?v=EtIw-AQXu_k", repo: "https://github.com/miawab/sailaab",
    caption: "The landing page: pick a spot on the map, or watch the 2022 replay that warned Dadu 10 days before the peak.",
    img: "khabardar", featured: true,
  },
  {
    slug: "jarvis", name: "Jarvis 2.0", kind: "Offline AI", ai: true,
    sub: "Fully offline AI voice assistant with tool calling, face unlock and a Next.js HUD",
    about: "A voice assistant that runs on your own computer with no internet. It waits for a wake word, turns your speech into text, answers through a local language model, calls tools when a task needs them and speaks the reply. A Next.js HUD shows the conversation next to live system stats and the weather.",
    points: [
      "Speech to text with faster-whisper, replies spoken with Piper TTS",
      "A local language model through Ollama, with agentic tool calling",
      "Face unlock through the webcam",
      "FastAPI backend wired to the Next.js HUD",
    ],
    stack: ["Python", "FastAPI", "Ollama", "faster-whisper", "Piper TTS", "Next.js"],
    role: "Solo project. I built all of it: the wake word and speech pipeline, the tool calling on a local model, face unlock, the FastAPI backend and the Next.js HUD.",
    caption: "The HUD waiting for the wake word: conversation on the right, live system stats, weather and the camera on the left.",
    repo: `${GH}/Jarvis-myversion`,
    img: "jarvis", featured: true,
  },
  {
    slug: "body-band", name: "Body Band", kind: "Webcam music",
    sub: "Music from your heartbeat and breath, read through a webcam",
    about: "Body Band reads your heartbeat and breathing through an ordinary webcam and turns them into music, in the browser.",
    stack: ["JavaScript"],
    role: "Solo project. I built the webcam reading of pulse and breath and the music engine that plays them.",
    caption: "The session console: cardiac rate, breath depth and breathing rate across the top, the breath pad and the camera sensor at the sides.",
    live: "https://bodyband.vercel.app", repo: `${GH}/BODY-BAND`,
    img: "bodyband", featured: true,
  },
  {
    slug: "intrux", name: "IntruX", kind: "Intrusion AI", ai: true,
    sub: "AI home intrusion detection: YOLOv8 on camera feeds with an operator dashboard",
    about: "IntruX watches home camera feeds and spots people in real time with YOLOv8. Detections go to a Next.js dashboard, where an operator sees the live feeds and the alerts. The backend is FastAPI, with Supabase and Redis.",
    stack: ["Python", "YOLOv8", "FastAPI", "Next.js", "Supabase", "Redis"],
    repo: `${GH}/Zemt-Intrux`,
    mock: "intrux",
  },
  {
    slug: "heist", name: "Heist", kind: "Stealth game",
    sub: "A stealth game in C++: take the gold and get out before five guards catch you",
    about: "Every round builds a new 15-room building. You take the gold from the room farthest away and carry it back to the green exit while five guards patrol. Taking it sets off an alarm that sends every guard after you. We wrote every data structure behind it ourselves, for the Data Structures and Algorithms course at NUST.",
    role: "The building generator, the guards' chase routes and the game loop, with the Dijkstra and Kruskal code behind them.",
    points: [
      "Kruskal's algorithm picks the doors so every room can be reached, then three more doors open so you can't get trapped as easily",
      "Guards hunt you along the cheapest route with Dijkstra. Dark rooms slow them down, so cutting through the dark buys you time",
      "Guards see in cones that stop at walls and get shorter in the dark",
      "All 161 tests pass, and the game runs in the browser",
    ],
    team: true,
    stack: ["C++", "raylib", "CMake", "WebAssembly"],
    live: "https://abdullahrauf245-hue.itch.io/heist", play: true,
    img: "heist",
    caption: "The alarm has gone off: every guard is hunting, and the red lines are their routes to the player.",
  },
  {
    slug: "internpulse", name: "InternPulse", kind: "Intern reviews",
    sub: "Reviews of internships at NSTP companies and SEECS labs, with filters, company pages and a 3-step review form",
    about: "Glassdoor-style reviews for internships at NSTP companies and SEECS labs at NUST. Students can browse programs, compare companies and leave a structured review. The scores are calculated from the reviews, so a new one updates them straight away. It runs fully in the browser, on sample data saved to localStorage.",
    points: [
      "Search and filter by category, stipend, location and review score",
      "Analytics dashboard with a hotspot map and trend charts",
      "Company pages with culture scores, reviews and comparisons with similar companies",
      "A 3-step review form that updates the scores",
    ],
    stack: ["React", "Vite", "React Router", "Recharts"],
    role: "Solo project. I designed and built the whole front end: the directory, filters, company pages, analytics and the review form.",
    caption: "The home page, with the market snapshot (median stipend, return offers) and the search into the directory.",
    live: "https://intern-rating-portal.vercel.app", repo: `${GH}/Intern-portal`,
    img: "internpulse", featured: true,
  },
  {
    slug: "whatsapp-scheduler", name: "WhatsApp Scheduler", kind: "Automation",
    sub: "Self-hosted app that sends WhatsApp messages at a set time, once or on repeat, with templates and contacts",
    about: "A self-hosted app for sending WhatsApp messages on a schedule. You link WhatsApp by scanning a QR code, write the message once, and it goes out at the set time, once or every day, week or month.",
    points: [
      "Placeholders like {name} filled in from your contacts",
      "Saved message templates",
      "Contacts sorted with categories and tags",
      "A live log of pending, sent and failed messages over WebSockets",
    ],
    stack: ["Node.js", "Express", "Baileys", "Socket.io", "node-cron", "SQLite"],
    repo: `${GH}/Whatsapp-Message-Scheduler-`,
    mock: "whatsapp",
  },
  {
    slug: "muslim-traders", name: "Muslim Traders", kind: "Business site",
    sub: "Website for a PTC distributorship in Chakwal",
    about: "The website for Muslim Traders, my family's PTC distributorship in Chakwal. It presents the business and its reach: 375+ distributors and 400,000+ stores.",
    stack: ["React 19", "TypeScript", "Vite", "Tailwind CSS", "shadcn/ui"],
    role: "I designed and built the site for the family business, from the brand look to deployment.",
    caption: "The home page: the shop front at night, with the story since 1988 below it.",
    live: "https://muslim-traders.vercel.app", repo: `${GH}/muslim-traders-2`,
    img: "muslimtraders", featured: true,
  },
  {
    slug: "nust-pulse", name: "NUST Pulse", kind: "Campus events",
    sub: "Events and society discovery platform for NUST students",
    about: "A place for NUST students to find campus events and societies, built for the CS-212 object-oriented programming course.",
    course: "CS-212 course project",
    stack: ["Java", "Spring Boot", "Supabase", "PostgreSQL", "JavaScript"],
    live: "https://nust-pulse.vercel.app", repo: `${GH}/Nust-society-and-portal-system-web-page`,
    img: "nustpulse",
  },
  {
    slug: "nust-cafe", name: "NUST Cafe Menu", kind: "Campus food",
    sub: "Search, filter and sort the menus of every NUST cafe in one place",
    about: "Every NUST cafe menu in one web app. Built with classmates as the end-semester project for Fundamentals of Computer Programming.",
    points: [
      "Search across every cafe's menu from the home page",
      "Filter by category and sort by name, price or rating inside each cafe",
      "Works on phones, tablets and desktops",
    ],
    team: true,
    stack: ["React", "React Router", "Tailwind CSS"],
    live: "https://nustcafe.vercel.app", repo: "https://github.com/ArqamWaheed/nustcafe",
    img: "nustcafe",
  },
  {
    slug: "studysnap", name: "StudySnap", kind: "Flashcards",
    sub: "Flashcards with spaced repetition that run offline in the browser, no account needed",
    about: "A flashcard app with spaced repetition and no backend or account. Everything is saved in your browser, so it works offline too. I built it as an assignment for the Dev Weekends fellowship.",
    points: [
      "SM-2 style reviews: rate each card Again, Hard, Good or Easy and it spaces the next review",
      "Decks with colour tags and full card editing",
      "Stats for mastery and progress per deck",
      "Dark mode that remembers your choice",
    ],
    stack: ["JavaScript", "HTML", "CSS", "localStorage"],
    live: "https://study-snap1.vercel.app", repo: `${GH}/Dev-weekend-assignment`,
    img: "studysnap",
  },
  {
    slug: "kidney-dbms", name: "Kidney Transplant DBMS", kind: "Database",
    sub: "Donor and patient records on a 16-table database",
    about: "A records system for kidney donors and patients on a 16-table database, built with classmates for the Database Systems course.",
    team: true,
    stack: ["SQL", "JavaScript"],
    live: "https://kidneymanagement.vercel.app", repo: `${GH}/DBS-SEM2`,
    img: "kidney",
  },
];

export const JOBS: Job[] = [
  { name: "ImagineArt (Vyro), Product Intern", sub: "Half product, half engineering on an AI image and video platform. I talk to users, work out what they need, then build and ship features with Claude Code and AI workflows.", date: "Dec 2026 - Present" },
  { name: "ZEMT, Frontend Intern", sub: "Built React features for an AI chatbot platform that answers from documents, wired to FastAPI services.", date: "Jun 2026 - Aug 2026" },
  { name: "FlyRank, UI/UX Intern", sub: "Designed interfaces in Figma and Canva.", date: "May 2026 - Jun 2026" },
  { name: "Dev Weekends Fellowship", sub: "DSA practice, project building and mentorship from industry engineers.", date: "Until Aug 2026" },
  { name: "Muslim Traders", sub: "B2B lead generation and distribution across 375+ distributors and 400K+ stores.", date: "Family business, ongoing" },
];

export const TOOLS: Tool[] = [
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

export const AWARDS: Award[] = [
  { title: "Won 1st of 101 teams at the Capital Youth Expo", sub: "Khabardar, a flood warning site that scores single houses from river forecasts, won the Project Round of the CYE 2026 hackathon.", date: "Dec 2026", meta: "Hackathon" },
  { title: "BS Data Science, NUST Islamabad", sub: "Algorithms, AI, networks, security and databases.", date: "2025 - 2029", meta: "Degree" },
  { title: "Intermediate, Punjab College", sub: "Scored 1069 out of 1200.", date: "2023 - 2025", meta: "FSc" },
  { title: "Matriculation, District Public School Chakwal", sub: "Scored 1059 out of 1100 and topped the district.", date: "2023", meta: "District topper" },
  { title: "AI Fluency, Forward and Intro to AI", sub: "AI Fluency: Framework and Foundations by Anthropic, Forward by McKinsey.org, and Introduction to AI by IBM.", date: "Apr - Jun 2026", meta: "Certificates" },
];
