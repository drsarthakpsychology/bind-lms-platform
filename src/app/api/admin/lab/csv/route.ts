import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin } from "@/lib/auth/guards";
import { loadTeacherData } from "@/lib/lab/teacher";
import { filterRows, teacherCsv } from "@/lib/lab/teacher-core";
import { localDate } from "@/lib/clinic/time";

export const dynamic = "force-dynamic";

/** GET /api/admin/lab/csv?q=&cohort=&exp=: the Lab work list as a file. Admin-only. */
export async function GET(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Not authorized." }, { status: 401 });
  const data = await loadTeacherData();
  if (data.status === "not-ready") return NextResponse.json({ error: "The Lab runs table is not in the database yet." }, { status: 503 });
  if (data.status !== "ok") return NextResponse.json({ error: "Lab work could not be loaded." }, { status: 503 });
  const p = req.nextUrl.searchParams;
  const rows = filterRows(data.rows, { q: (p.get("q") ?? "").slice(0, 80), cohort: p.get("cohort") ?? "", exp: p.get("exp") ?? "" });
  return new NextResponse("﻿" + teacherCsv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="lab-work-${localDate(Date.now())}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
