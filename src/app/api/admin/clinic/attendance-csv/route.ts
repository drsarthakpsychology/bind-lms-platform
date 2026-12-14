import { NextResponse } from "next/server";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { ApiFail } from "@/lib/app-api/respond";
import { rangeAttendanceCsv } from "@/lib/clinic/attendance-export";
import { clinicDb } from "@/lib/clinic/db";
import { idOrNull } from "@/lib/clinic/schemas";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** GET /api/admin/clinic/attendance-csv?cohort=&from=&to=: attendance across sessions between two dates, as a file. Super Admin only. */
export async function GET(req: Request) {
  if (!(await requireSuperAdmin())) return NextResponse.json({ error: "Only the Super Admin can download this." }, { status: 403 });
  const q = new URL(req.url).searchParams;
  try {
    const f = await rangeAttendanceCsv(clinicDb(), idOrNull(q.get("cohort")), q.get("from")?.slice(0, 10) ?? null, q.get("to")?.slice(0, 10) ?? null, Date.now());
    // The byte order mark tells Excel the file is UTF-8.
    return new NextResponse("﻿" + f.csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${f.filename.replace(/"/g, "")}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (e) {
    if (e instanceof ApiFail) return NextResponse.json({ error: e.message }, { status: e.code === "not_found" ? 404 : 400 });
    console.error("attendance range csv failed:", e instanceof Error ? (e.stack ?? e.message) : e);
    return NextResponse.json({ error: "Could not make the file. Try again." }, { status: 500 });
  }
}
