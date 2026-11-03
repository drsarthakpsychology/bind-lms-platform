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

const geist = readFileSync(join(process.cwd(), "src/lib/og/fonts/Geist-Regular.ttf"));
const sansBold = readFileSync(join(process.cwd(), "src/lib/og/fonts/LiberationSans-Bold.ttf"));

/**
 * Full certificate as a high-resolution PNG (1200×848, A4 landscape). Mirrors
 * the on-screen certificate preview — the complete certificate with recipient,
 * title, issuing organisation, issue date and credential id — with no LMS
 * chrome. Public (no auth) and carries the same fields the verification page
 * already shows.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ certificateId: string }> }) {
  const { certificateId } = await params;
  const admin = createAdminClient();

  const { data: cred } = await admin
    .from("credentials")
    .select("student_name, status, issued_at, achievements(title, icon, tone), profiles(roll_number, cohort_members(cohorts(name)))")
    .eq("credential_id", certificateId)
    .maybeSingle();

  const a = Array.isArray(cred?.achievements) ? cred.achievements[0] : cred?.achievements;
  const title = (a?.title as string) || "VIBHA School of Psychology";
  const icon = (a?.icon as string) || "🎓";
  const tone = (a?.tone as string) || "lime";
  const ring = tone === "blue" ? BLUE : LIME;
  const name = (cred?.student_name as string) || "";
  const profile = (cred as { profiles?: { cohort_members?: { cohorts?: { name?: string } }[] } })?.profiles;
  const cm = profile?.cohort_members;
  const cohort = (Array.isArray(cm) ? cm[0] : cm)?.cohorts?.name ?? null;
  const issued = cred?.issued_at
    ? new Date(cred.issued_at).toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" })
    : null;
  const verified = cred?.status === "issued";
  const pill = verified ? "Verified" : cred?.status === "revoked" ? "Revoked" : "Credential";

  return new ImageResponse(
    (
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: WHITE,
          border: `10px solid ${INK}`,
          borderRadius: 20,
          fontFamily: "Geist",
        }}
      >
        {/* brand band */}
        <div style={{ display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: "22px 44px", background: BLUE }}>
          <div style={{ display: "flex", fontSize: 22, fontWeight: 700, color: WHITE, letterSpacing: "0.08em", textTransform: "uppercase" }}>
            VIBHA School of Psychology
          </div>
          <div style={{ display: "flex", padding: "8px 18px", background: LIME, border: `3px solid ${INK}`, borderRadius: 999, fontSize: 16, fontWeight: 800, color: INK, letterSpacing: "0.05em", textTransform: "uppercase" }}>
            {pill}
          </div>
        </div>
        <div style={{ display: "flex", width: "100%", height: 12, background: LIME, borderBottom: `6px solid ${INK}` }} />

        {/* body */}
        <div style={{ display: "flex", flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: "34px 60px" }}>
          {/* left: badge seal */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: 300 }}>
            <div style={{ position: "relative", width: 200, height: 200, display: "flex" }}>
              <div style={{ position: "absolute", left: 10, top: 10, width: 200, height: 200, borderRadius: "50%", background: INK, display: "flex" }} />
              <div style={{ position: "absolute", left: 0, top: 0, width: 200, height: 200, borderRadius: "50%", background: ring, border: `8px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div style={{ display: "flex", width: 156, height: 156, borderRadius: "50%", background: WHITE, border: `8px solid ${INK}`, alignItems: "center", justifyContent: "center", fontSize: 90, lineHeight: 1 }}>
                  {icon}
                </div>
              </div>
            </div>
          </div>

          {/* right: certificate text */}
          <div style={{ display: "flex", flex: 1, flexDirection: "column", alignItems: "center", justifyContent: "center", paddingLeft: 30 }}>
            <div style={{ display: "flex", fontSize: 16, fontWeight: 700, color: BLUE, letterSpacing: "0.18em", textTransform: "uppercase", marginBottom: 18 }}>
              Certificate of Achievement
            </div>
            <div style={{ display: "flex", fontSize: 52, fontWeight: 700, fontFamily: "SansBold", color: INK, lineHeight: 1.05, textAlign: "center" }}>
              {name}
            </div>
            <div style={{ display: "flex", fontSize: 18, color: MUTED, marginTop: 10 }}>has successfully completed</div>
            <div style={{ display: "flex", fontSize: 34, fontWeight: 700, fontFamily: "SansBold", color: INK, lineHeight: 1.1, textAlign: "center", marginTop: 12 }}>
              {title}
            </div>
            {cohort ? (
              <div style={{ display: "flex", fontSize: 18, fontWeight: 600, color: BLUE, marginTop: 12 }}>as part of {cohort}</div>
            ) : null}
            {issued ? <div style={{ display: "flex", fontSize: 18, color: MUTED, marginTop: 16 }}>Issued {issued}</div> : null}

            <div style={{ display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 14, marginTop: 28, width: "100%" }}>
              <div style={{ display: "flex", fontSize: 13, color: MUTED, fontFamily: "Geist" }}>vibhapsychology.com/verify</div>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 848,
      fonts: [
        { name: "Geist", data: geist, weight: 400, style: "normal" },
        { name: "SansBold", data: sansBold, weight: 700, style: "normal" },
      ],
      headers: { "cache-control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800" },
    },
  );
}
