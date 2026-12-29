import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { createAdminClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const contentType = "image/png";

const BLUE = "#1d44d8";
const LIME = "#cdf24b";
const INK = "#111111";
const WHITE = "#ffffff";

const geist = readFileSync(join(process.cwd(), "src/lib/og/fonts/Geist-Regular.ttf"));
const sansBold = readFileSync(join(process.cwd(), "src/lib/og/fonts/LiberationSans-Bold.ttf"));

/**
 * Downloadable badge image (640×640 PNG) for a credential. The seal ring colour
 * follows the achievement tone; the emblem is the achievement icon. Public (no
 * auth) and carries no personal data — just the VIBHA mark and the icon.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ certificateId: string }> }) {
  const { certificateId } = await params;
  const admin = createAdminClient();

  const { data: cred } = await admin
    .from("credentials")
    .select("achievements(icon, tone)")
    .eq("credential_id", certificateId)
    .maybeSingle();

  const a = Array.isArray(cred?.achievements) ? cred.achievements[0] : cred?.achievements;
  const icon = (a?.icon as string) || "🎓";
  const tone = (a?.tone as string) || "lime";
  const ring = tone === "blue" ? BLUE : LIME;

  return new ImageResponse(
    (
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "transparent",
        }}
      >
        {/* seal (hard offset shadow) */}
        <div style={{ position: "relative", width: 470, height: 470, display: "flex" }}>
          <div style={{ position: "absolute", left: 18, top: 18, width: 470, height: 470, borderRadius: "50%", background: INK, display: "flex" }} />
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: 470,
              height: 470,
              borderRadius: "50%",
              background: ring,
              border: "12px solid #111111",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                display: "flex",
                width: 376,
                height: 376,
                borderRadius: "50%",
                background: WHITE,
                border: "12px solid #111111",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 200,
                lineHeight: 1,
              }}
            >
              {icon}
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            marginTop: 30,
            fontSize: 40,
            fontWeight: 700,
            fontFamily: "SansBold",
            color: INK,
            letterSpacing: "0.08em",
          }}
        >
          VIBHA
        </div>
      </div>
    ),
    {
      width: 640,
      height: 640,
      fonts: [
        { name: "Geist", data: geist, weight: 400, style: "normal" },
        { name: "SansBold", data: sansBold, weight: 700, style: "normal" },
      ],
      headers: { "cache-control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800" },
    },
  );
}
