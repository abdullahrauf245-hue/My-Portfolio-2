import { Redirect, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect, useLayoutEffect, useRef, useState, createContext, useContext } from "react";
import Home from "@/pages/Home";
import { lazy, Suspense } from "react";
import NotFound from "@/pages/not-found";
import { PROJECTS } from "@/site/data";

/* The case study page loads only when someone opens one, so the home page downloads less. */
const ProjectPage = lazy(() => import("@/pages/project"));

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

/* Every section lives on the home page now. These paths open it at that section,
   so old links (and the old /projects, /experience... pages) still land in the right place. */
const SECTIONS: Record<string, string> = {
  "/projects": "projects",
  "/experience": "experience",
  "/tools": "tools",
  "/awards": "awards",
  "/skills": "tools",
  "/education": "awards",
  "/activity": "github",
};

/* Paths from the old one-page site that now mean the top of the home page. */
const MOVED: Record<string, string> = {
  "/overview": "/",
  "/about": "/",
};

/* A new page starts at the top; the first load keeps the browser's own scroll position. */
function useScrollTopOnChange(key: string) {
  const first = useRef(true);
  useLayoutEffect(() => {
    if (first.current) { first.current = false; return; }
    if (!window.location.hash) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [key]);
}

function Router() {
  const [path] = useLocation();
  useScrollTopOnChange(path);
  const clean = path.length > 1 ? path.replace(/\/+$/, "") : path;
  const target = MOVED[clean] ?? (clean !== path ? clean : null);
  if (target) return <Redirect to={target} replace />;

  if (path === "/") return <Home />;
  if (SECTIONS[path]) return <Home key={path} section={SECTIONS[path]} />;

  const slug = path.match(/^\/projects\/([^/]+)$/)?.[1];
  const project = PROJECTS.find((p) => p.slug === slug);
  if (project) return <Suspense fallback={<div className="s-site" style={{ minHeight: "100vh" }} />}><ProjectPage key={path} project={project} /></Suspense>;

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
