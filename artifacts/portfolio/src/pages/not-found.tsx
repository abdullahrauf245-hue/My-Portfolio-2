import "../folio.css";

export default function NotFound() {
  return (
    <div className="folio" style={{ display: "grid", placeItems: "center", padding: "40px 20px" }}>
      <main style={{ textAlign: "center" }}>
        <h1 className="f-h" style={{ fontSize: "clamp(56px, 12vw, 110px)" }}>
          <span>404</span>
          <span className="dim">Not found</span>
        </h1>
        <p className="f-lead" style={{ margin: "18px auto 0" }}>This page does not exist. The portfolio is one page away.</p>
        <a href="/" className="f-submit" style={{ display: "inline-grid", placeItems: "center", marginTop: 32, padding: "0 28px", height: 44 }}>
          Back to the portfolio
        </a>
      </main>
    </div>
  );
}
