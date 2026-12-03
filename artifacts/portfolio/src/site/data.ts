import { Briefcase, Folder, Home as HomeIcon, Trophy, Wrench } from "lucide-react";

export const GH_USER = "abdullahrauf245-hue";
export const GH = `https://github.com/${GH_USER}`;
export const LINKEDIN = "https://www.linkedin.com/in/muhammad-abdullah-84159837b/";
export const EMAIL = "abdullahrauf245@gmail.com";
export const CV = "/Muhammad_Abdullah_CV.pdf";

export const NAV = [
  { href: "/", label: "Home", Icon: HomeIcon },
  { href: "/projects", label: "Projects", Icon: Folder },
  { href: "/experience", label: "Experience", Icon: Briefcase },
  { href: "/tools", label: "Tools", Icon: Wrench },
  { href: "/awards", label: "Awards", Icon: Trophy },
];

/* img: a file in public/work. mock: a text thumbnail for projects with no screenshot. */
export type Project = { name: string; sub: string; href: string; img?: string; mock?: "intrux" | "whatsapp" };
export type Job = { name: string; sub: string; date: string };
export type Tool = { name: string; sub: string; icon: string };
export type Award = { title: string; sub: string; date: string; meta: string };

export const PROJECTS: Project[] = [
  { name: "Khabardar", sub: "Flood warnings for your house, not your district. 1st of 101 teams, Capital Youth Expo", img: "khabardar", href: "https://khabardar-pk.vercel.app" },
  { name: "Jarvis 2.0", sub: "Fully offline AI voice assistant with tool calling, face unlock and a Next.js HUD", img: "jarvis", href: `${GH}/Jarvis-myversion` },
  { name: "Body Band", sub: "Music from your heartbeat and breath, read through a webcam", img: "bodyband", href: "https://bodyband.vercel.app" },
  { name: "IntruX", sub: "AI home intrusion detection: YOLOv8 on camera feeds with an operator dashboard", mock: "intrux", href: `${GH}/Zemt-Intrux` },
  { name: "InternPulse", sub: "Reviews of internships at NSTP companies and SEECS labs, with filters, company pages and a 3-step review form", img: "internpulse", href: "https://intern-rating-portal.vercel.app" },
  { name: "WhatsApp Scheduler", sub: "Self-hosted app that sends WhatsApp messages at a set time, once or on repeat, with templates and contacts", mock: "whatsapp", href: `${GH}/Whatsapp-Message-Scheduler-` },
  { name: "Muslim Traders", sub: "Website for a PTC distributorship in Chakwal", img: "muslimtraders", href: "https://muslim-traders.vercel.app" },
  { name: "NUST Pulse", sub: "Events and society discovery platform for NUST students", img: "nustpulse", href: "https://nust-pulse.vercel.app" },
  { name: "NUST Cafe Menu", sub: "Search, filter and sort the menus of every NUST cafe in one place", img: "nustcafe", href: "https://nustcafe.vercel.app" },
  { name: "StudySnap", sub: "Flashcards with spaced repetition that run offline in the browser, no account needed", img: "studysnap", href: "https://study-snap1.vercel.app" },
  { name: "Kidney Transplant DBMS", sub: "Donor and patient records on a 16-table database", img: "kidney", href: "https://kidneymanagement.vercel.app" },
];

export const JOBS: Job[] = [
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
  { title: "Won 1st of 101 teams at the Capital Youth Expo", sub: "Khabardar, a flood warning site that scores single houses from river forecasts, won the Innovation Sprint.", date: "Dec 2026", meta: "Hackathon" },
  { title: "BS Data Science, NUST Islamabad", sub: "Algorithms, AI, networks, security and databases.", date: "2025 - 2029", meta: "Degree" },
  { title: "Intermediate, Punjab College", sub: "Scored 1069 out of 1200.", date: "2023 - 2025", meta: "FSc" },
  { title: "Matriculation, District Public School Chakwal", sub: "Scored 1059 out of 1100 and topped the district.", date: "2023", meta: "District topper" },
  { title: "AI Fluency, Forward and Intro to AI", sub: "AI Fluency: Framework and Foundations by Anthropic, Forward by McKinsey.org, and Introduction to AI by IBM.", date: "Apr - Jun 2026", meta: "Certificates" },
];
