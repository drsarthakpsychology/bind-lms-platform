import { NextResponse } from "next/server";
import { drugDetail } from "@/lib/psychopharm/store";
import { isAdminLike } from "@/lib/auth/guards";
import { requireStudentApi } from "@/lib/auth/api-guard";

/**
 * Returns a drug's dose bands (for the search dose-chip step, D2).
 * Static, reviewed data. Auth-gated to enrolled students/admins.
 */
export async function GET(req: Request) {
  // Signed in, not paused, a full account, and Medicines not switched off for
  // this student (the same gate as the Medicines page).
  const access = await requireStudentApi({ path: "/practice/medicines" });
  if (!access.ok) return access.response;
  if (!isAdminLike(access.profile)) return NextResponse.json([]); // the older library is for admins only
  const { searchParams } = new URL(req.url);
  const drug = searchParams.get("drug") ?? "";
  const detail = drugDetail(drug);
  if (!detail) return NextResponse.json([]);
  return NextResponse.json(
    detail.bands.map((b) => ({
      low: b.low,
      high: b.high,
      unit: b.unit,
      band_label: b.band_label,
      band_type: b.band_type,
    })),
  );
}