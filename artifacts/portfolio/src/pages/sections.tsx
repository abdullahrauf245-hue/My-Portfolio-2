import {
  AwardsSection, ContactSection, ExperienceSection, ToolsSection, usePageTitle,
} from "@/site/ui";
import { ProjectsShowcase } from "@/site/showcase";

/* One page per section: the full list, then the contact form. */

export function ProjectsPage() {
  usePageTitle("Projects | Muhammad Abdullah");
  return <><ProjectsShowcase /><ContactSection /></>;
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
