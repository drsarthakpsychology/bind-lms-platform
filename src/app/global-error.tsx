"use client";

import * as React from "react";
import Link from "next/link";
import { reportError } from "@/lib/monitoring/sentry-client";

/**
 * Root-layout error boundary. `error.tsx` wraps pages but NOT the layout of
 * its own segment, so if the root layout throws (fonts, theme provider,
 * toaster), this file is the only thing between the user and the bare Next.js
 * fallback. It replaces the root layout entirely, so it must define its own
 * <html>/<body> and cannot rely on globals.css or the app theme: the palette
 * below is the design system's (white, ink, lime action, blue focus), inlined,
 * with its dark twin for people whose device is in dark mode.
 * Production error.message is generic by design; only the digest is surfaced.
 */
export default function GlobalError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  React.useEffect(() => {
    // Root-layout failures are the rarest and most important to see: the
    // global boundary is the only code that runs when the layout itself threw.
    reportError(error);
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          background: "var(--ge-bg)",
          color: "var(--ge-ink)",
          fontFamily:
            "Archivo, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif",
        }}
      >
        <style>{`:root{--ge-bg:#f5f5f5;--ge-ink:#111111;--ge-card:#ffffff;--ge-muted:#4d4d4d;--ge-focus:#1d44d8;color-scheme:light}@media (prefers-color-scheme:dark){:root{--ge-bg:#0d0d0d;--ge-ink:#ffffff;--ge-card:#181818;--ge-muted:#b5b5b5;--ge-focus:#cdf24b;color-scheme:dark}}a:focus-visible,button:focus-visible{outline:3px solid var(--ge-focus);outline-offset:2px}.ge-btn{min-height:44px;box-sizing:border-box;transition:transform 120ms ease-out}.ge-btn:active{transform:translateY(1px)}@media (prefers-reduced-motion:reduce){.ge-btn{transition:none}}`}</style>
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "2rem",
          }}
        >
          <div style={{ maxWidth: "28rem", width: "100%", textAlign: "center" }}>
            <div
              aria-hidden
              style={{
                margin: "0 auto",
                width: "3rem",
                height: "3rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: "2px solid var(--ge-ink)",
                borderRadius: "0.375rem",
                background: "var(--ge-card)",
                fontWeight: 700,
                fontSize: "1.25rem",
              }}
            >
              !
            </div>
            <h1
              style={{
                margin: "1.25rem 0 0.25rem",
                fontSize: "1.5rem",
                lineHeight: 1.15,
                letterSpacing: "-0.025em",
                fontWeight: 700,
              }}
            >
              VIBHA hit a problem
            </h1>
            <p
              style={{
                margin: "0 auto",
                maxWidth: "22rem",
                fontSize: "0.875rem",
                lineHeight: 1.5,
                color: "var(--ge-muted)",
              }}
            >
              Nothing you did is lost. Reload the page. If it happens again, send us the code below.
            </p>
            <div
              style={{
                marginTop: "1.5rem",
                display: "flex",
                flexWrap: "wrap",
                gap: "0.5rem",
                justifyContent: "center",
              }}
            >
              <button
                type="button"
                onClick={() => unstable_retry()}
                className="ge-btn"
                style={{
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  border: "2px solid #111111",
                  borderRadius: "0.625rem",
                  background: "#cdf24b",
                  color: "#111111",
                  boxShadow: "2px 2px 0 0 var(--ge-ink)",
                  fontSize: "0.9375rem",
                  fontWeight: 700,
                  padding: "0.5rem 1.125rem",
                }}
              >
                Reload the page
              </button>
              <Link
                href="/"
                className="ge-btn"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  border: "2px solid var(--ge-ink)",
                  borderRadius: "0.625rem",
                  background: "var(--ge-card)",
                  color: "var(--ge-ink)",
                  fontSize: "0.9375rem",
                  fontWeight: 700,
                  padding: "0.5rem 1.125rem",
                  textDecoration: "none",
                }}
              >
                Back to the home page
              </Link>
            </div>
            {error.digest ? (
              <p style={{ margin: "1.5rem 0 0", fontSize: "0.75rem", color: "var(--ge-muted)" }}>
                Code for support: <span style={{ fontFamily: "ui-monospace, monospace" }}>{error.digest}</span>
              </p>
            ) : null}
          </div>
        </div>
      </body>
    </html>
  );
}
