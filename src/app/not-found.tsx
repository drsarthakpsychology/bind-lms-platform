import type { Metadata } from "next";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

/**
 * For a page that looks something up and finds nothing (a policy, a form). An
 * address that is no page at all gets src/app/site/not-found. Next.js sends this
 * file with every page of the app, so it is small: the blue sign and one way
 * on, which leads each person to the own start.
 */
const blue = { background: "#2a37e8", color: "#fff", padding: "12px 20px 20px" } as const;
export default function NotFound() {
  return (
    <div className="min-h-dvh bg-white" style={{ color: "#10131f" }}>
      <header style={{ padding: "0 20px" }}>
        <a href="/go/home" aria-label="VIBHA, home" style={{ display: "inline-flex", alignItems: "center", minHeight: 56, fontWeight: 750, fontSize: 24, color: "#2a37e8" }}>VIBHA</a>
      </header>
      <main id="main">
        <div style={blue}>
          <h1 style={{ fontSize: 40, lineHeight: 1, fontWeight: 750, letterSpacing: "-.018em", fontStretch: "84%" }}>Page not found</h1>
          <p style={{ fontSize: 22, lineHeight: 1.24, marginTop: 8 }}>This page has moved, or the link is wrong.</p>
        </div>
        <p style={{ padding: "24px 20px" }}>
          <a href="/go/home" style={{ display: "inline-flex", alignItems: "center", minHeight: 52, padding: "0 20px", borderRadius: 10, background: "#2a37e8", color: "#fff", fontWeight: 650 }}>Go home</a>
        </p>
      </main>
    </div>
  );
}
