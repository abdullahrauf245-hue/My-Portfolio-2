import { Link } from "wouter";
import { usePageTitle } from "@/sticker/usePageTitle";
import "@/sticker/sticker.css";

export default function NotFound() {
  usePageTitle("Not found | Muhammad Abdullah", true);
  return (
    <main className="s-site s-404">
      <p className="s-contact__hand">this sticker fell off</p>
      <h1>404</h1>
      <p>This page does not exist. The portfolio is one click away.</p>
      <Link className="s-pill s-pill--solid s-pill--lg" href="/">Back to the portfolio</Link>
    </main>
  );
}
