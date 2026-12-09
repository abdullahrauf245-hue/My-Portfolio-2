import { Link } from "wouter";
import { ArrowRight, Download, Layers, LayoutTemplate } from "lucide-react";
import { CV, PROJECTS } from "@/site/data";
import {
  AwardsSection, ContactSection, ExperienceSection, GitHubSection, ProjectsSection, ToolsSection, usePageTitle,
} from "@/site/ui";

export default function Home() {
  usePageTitle("Muhammad Abdullah, AI and full-stack developer");

  return (
    <>
      <section className="f-hero">
        {/* Phones and tablets: name and photo lead, in place of the big profile card above the headline. */}
        <div className="f-hero__me f-in">
          <img src="/me.webp" alt="" width={720} height={900} />
          <p>Muhammad Abdullah</p>
        </div>
        <h1 className="f-h f-in"><span>AI &amp; Web</span><span className="dim">Developer</span></h1>
        <p className="f-lead f-in">Product Intern at ImagineArt · Data Science at NUST. I build offline voice assistants, flood warnings for single houses and web platforms with FastAPI, Next.js and Supabase.</p>
        <div className="f-actions f-hero__acts f-in">
          <Link className="f-btn f-btn--solid" href="/projects">View featured work <ArrowRight aria-hidden="true" /></Link>
          <a className="f-btn" href={CV} download><Download aria-hidden="true" /> Download CV</a>
        </div>
        <div className="f-stats f-in">
          <div className="f-stat"><b>+{PROJECTS.length}</b><span>Projects</span><span>shipped</span></div>
          <div className="f-stat"><b>+2</b><span>Internships</span><span>done</span></div>
          <div className="f-stat"><b>#1</b><span>Of 101</span><span>teams</span></div>
        </div>
      </section>

      <ProjectsSection limit={3} />

      <section className="f-sec f-sec--tiles" aria-label="What I work on">
        <div className="f-tiles f-in">
          <Link className="f-tile f-tile--orange" href="/projects">
            <svg className="f-tile__bg" viewBox="0 0 300 240" preserveAspectRatio="none" fill="none" aria-hidden="true">
              <path d="M-10 225 C 80 180, 120 230, 180 150 C 230 80, 200 20, 310 30" stroke="rgba(202,89,46,0.45)" strokeWidth="5" />
              <path d="M120 -10 C 140 60, 230 60, 310 120" stroke="rgba(202,89,46,0.45)" strokeWidth="5" />
            </svg>
            <Layers className="f-tile__icon" strokeWidth={1.6} />
            <p className="f-tile__title">AI agents, RAG, voice assistants</p>
            <span className="f-tile__go" aria-hidden="true"><ArrowRight /></span>
          </Link>
          <Link className="f-tile f-tile--lime" href="/tools">
            <svg className="f-tile__bg" viewBox="0 0 366 240" preserveAspectRatio="none" fill="none" aria-hidden="true">
              <path d="M20 -5 L0 120 L80 50 L105 160 L190 55 L215 160 L265 105 L285 245 L366 110" stroke="rgba(108,227,182,0.55)" strokeWidth="5" strokeLinejoin="round" />
            </svg>
            <LayoutTemplate className="f-tile__icon" strokeWidth={1.6} />
            <p className="f-tile__title">React, Next.js, FastAPI, Supabase</p>
            <span className="f-tile__go" aria-hidden="true"><ArrowRight /></span>
          </Link>
        </div>
      </section>

      <ExperienceSection limit={3} />
      <ToolsSection limit={6} />
      <AwardsSection limit={3} />
      <ContactSection />
      <GitHubSection />
    </>
  );
}
