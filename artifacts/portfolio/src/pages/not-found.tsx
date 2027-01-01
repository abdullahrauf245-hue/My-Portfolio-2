import { Link } from "wouter";
import { usePageTitle } from "@/site/usePageTitle";
import { PAGE_NIGHT, useDaylight } from "@/town/daylight";
import "@/town/theme.css";
import "@/town/pages.css";

export default function NotFound() {
  usePageTitle("Not found | Muhammad Abdullah", true);
  const { night, toggle } = useDaylight(PAGE_NIGHT);
  return (
    <div className={night ? "town night page" : "town page"}>
      <header className="bar">
        <Link className="btn me" href="/">Abdullah</Link>
        <button type="button" className="btn" onClick={toggle} aria-label={night ? "Switch to day" : "Switch to night"}>{night ? "Day" : "Night"}</button>
      </header>
      <main>
        <h1>This page isn't in the town.</h1>
        <p className="lead">Error 404. The link may be old or mistyped.</p>
        <div className="row"><Link className="btn main" href="/">Back to the town</Link></div>
      </main>
    </div>
  );
}
