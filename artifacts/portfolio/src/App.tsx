import { Redirect, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect, useState, createContext, useContext, type ComponentType } from "react";
import Home from "@/pages/Home";
import { AwardsPage, ExperiencePage, ProjectsPage, ToolsPage } from "@/pages/sections";
import ProjectPage from "@/pages/project";
import NotFound from "@/pages/not-found";
import { Layout } from "@/site/ui";
import { PROJECTS } from "@/site/data";

const queryClient = new QueryClient();

type Theme = "light" | "dark";
type ThemeContextType = {
  theme: Theme;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}

const PAGES: Record<string, ComponentType> = {
  "/": Home,
  "/projects": ProjectsPage,
  "/experience": ExperiencePage,
  "/tools": ToolsPage,
  "/awards": AwardsPage,
};

/* Paths from the old one-page site, sent to the page that now holds that section. */
const MOVED: Record<string, string> = {
  "/overview": "/",
  "/about": "/",
  "/activity": "/",
  "/skills": "/tools",
  "/education": "/awards",
};

/* The layout (nav and profile card) stays mounted; only the page inside it changes. */
function Router() {
  const [path] = useLocation();
  const clean = path.length > 1 ? path.replace(/\/+$/, "") : path;
  const target = MOVED[clean] ?? (clean !== path ? clean : null);
  if (target) return <Redirect to={target} replace />;

  const Page = PAGES[path];
  if (Page) return <Layout><Page key={path} /></Layout>;

  const slug = path.match(/^\/projects\/([^/]+)$/)?.[1];
  const project = PROJECTS.find((p) => p.slug === slug);
  if (project) return <Layout><ProjectPage key={path} project={project} /></Layout>;

  return <NotFound />;
}

function App() {
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("theme");
      if (saved === "light" || saved === "dark") {
        return saved;
      }
    }
    return "dark";
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
      root.classList.remove("light");
    } else {
      root.classList.add("light");
      root.classList.remove("dark");
    }
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeContext.Provider>
  );
}

export default App;
