import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { createAdminClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const contentType = "image/png";

const BLUE = "#1d44d8";
const LIME = "#cdf24b";
const INK = "#111111";
const MUTED = "#4d4d4d";
const WHITE = "#ffffff";

// Loaded once at module scope — the image never depends on these changing.
// Fonts live in the repo (not node_modules) so Vercel's file tracing keeps them
// in the serverless bundle at runtime.
const geist = readFileSync(join(process.cwd(), "src/lib/og/fonts/Geist-Regular.ttf"));
const sansBold = readFileSync(join(process.cwd(), "src/lib/og/fonts/LiberationSans-Bold.ttf"));

/**
 * Dynamic 1200×627 sharing image for a credential. Public (no auth), and
 * deliberately omits the student's name — the thumbnail only ever shows the
 * institution, credential title, issue date and verified status, so LinkedIn's
 * crawler never indexes personal data.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ certificateId: string }> }) {
  const { certificateId } = await params;
  const admin = createAdminClient();

  const { data: cred } = await admin
    .from("credentials")
    .select("status, issued_at, achievements(title)")
    .eq("credential_id", certificateId)
    .maybeSingle();

  const a = Array.isArray(cred?.achievements) ? cred.achievements[0] : cred?.achievements;
  const title = (a?.title as string) || "VIBHA School of Psychology";
  const status = (cred?.status as string) || "unknown";
  const issued = cred?.issued_at
    ? new Date(cred.issued_at).toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" })
    : null;

  const pill = status === "issued" ? "Verified" : status === "revoked" ? "Revoked" : "Credential";
  const pillBg = status === "issued" ? LIME : status === "revoked" ? "#fdecea" : WHITE;
  const pillFg = status === "revoked" ? "#b42318" : INK;

  const titleSize = title.length > 34 ? 44 : title.length > 22 ? 54 : 64;

  return new ImageResponse(
    (
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          display: "flex",
          background: BLUE,
          fontFamily: "Geist",
        }}
      >
        {/* hard offset shadow */}
        <div style={{ position: "absolute", left: 176, top: 132, width: 880, height: 402, background: INK, display: "flex" }} />
        {/* certificate card */}
        <div
          style={{
            position: "absolute",
            left: 160,
            top: 114,
            width: 880,
            height: 402,
            display: "flex",
            flexDirection: "column",
            background: WHITE,
            border: `6px solid ${INK}`,
            borderRadius: 24,
            overflow: "hidden",
          }}
        >
          <div style={{ display: "flex", width: "100%", height: 18, background: LIME, borderBottom: `6px solid ${INK}` }} />
          <div style={{ display: "flex", flexDirection: "column", flex: 1, padding: "42px 52px", justifyContent: "space-between" }}>
            <div style={{ display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", fontSize: 22, fontWeight: 700, color: INK, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                VIBHA School of Psychology
              </div>
              <div
                style={{
                  display: "flex",
                  padding: "9px 18px",
                  background: pillBg,
                  border: `3px solid ${INK}`,
                  borderRadius: 999,
                  fontSize: 18,
                  fontWeight: 800,
                  color: pillFg,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                }}
              >
                {pill}
              </div>
            </div>

            <div
              style={{
                display: "flex",
                fontSize: titleSize,
                fontWeight: 700,
                fontFamily: "SansBold",
                color: INK,
                lineHeight: 1.05,
                letterSpacing: "-0.02em",
              }}
            >
              {title}
            </div>

            <div style={{ display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", fontSize: 20, fontWeight: 600, color: MUTED }}>
                {issued ? `Issued ${issued}` : "VIBHA School of Psychology"}
              </div>
              <div style={{ display: "flex", fontSize: 18, fontWeight: 700, color: MUTED, letterSpacing: "0.02em" }}>
                vibhapsychology.com/verify
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 627,
      fonts: [
        { name: "Geist", data: geist, weight: 400, style: "normal" },
        { name: "SansBold", data: sansBold, weight: 700, style: "normal" },
      ],
      headers: { "cache-control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800" },
    },
  );
}
