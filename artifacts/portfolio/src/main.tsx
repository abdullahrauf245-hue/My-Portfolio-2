import { createRoot } from "react-dom/client";
import App from "./App";
import "@fontsource-variable/gabarito";
import "./index.css";
import { loadContributions } from "./site/contributions";

// Fetch the GitHub graph now, in parallel with the first render, so it is ready on the home page.
loadContributions().catch(() => {});

createRoot(document.getElementById("root")!).render(<App />);
