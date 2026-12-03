import {
  AwardsSection, ContactSection, ExperienceSection, ProjectsSection, ToolsSection, usePageTitle,
} from "@/site/ui";

/* One page per section: the full list, then the contact form. */

export function ProjectsPage() {
  usePageTitle("Projects | Muhammad Abdullah");
  return <><ProjectsSection /><ContactSection /></>;
}

export function ExperiencePage() {
  usePageTitle("Experience | Muhammad Abdullah");
  return <><ExperienceSection /><ContactSection /></>;
}

export function ToolsPage() {
  usePageTitle("Tools | Muhammad Abdullah");
  return <><ToolsSection /><ContactSection /></>;
}

export function AwardsPage() {
  usePageTitle("Awards and education | Muhammad Abdullah");
  return <><AwardsSection /><ContactSection /></>;
}
