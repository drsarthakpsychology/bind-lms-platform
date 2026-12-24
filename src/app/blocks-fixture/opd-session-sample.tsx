"use client";

import { AdminPage } from "@/app/(dashboard)/admin/_v2/kit";
import { OpdAttendance } from "@/app/(dashboard)/admin/clinic/_ui/opd-attendance";

/** Invented students and a blank page for a PDF. Nothing is saved. */
export function OpdSessionSample() {
  const row = (i: number, name: string, over = {}) => ({ userId: `u${i}`, name, roll: `VSP-0${40 + i}`, status: "upcoming", inAt: null, outAt: null, late: false, minutes: null, manual: false, note: null, earlyLeaveAt: null, ...over });
  const sent = (n: number) => ({ visit: { state: "waiting", cases: n, paperId: `p${n}`, sentAt: "x", note: null, files: [] } });
  const first = { v: 1, session: { id: "s", date: "2026-12-22", start: "11:00", end: "14:00", kind: "opd_morning", title: "OPD Morning", status: "scheduled" }, open: false, lateMinutes: 10, rows: [row(1, "Aarav Shah", sent(1)), row(2, "Anika Verma", sent(2)), row(3, "Dev Patel", { inAt: "a", outAt: "b", status: "present" }), row(4, "Diya Mehta")], counts: {}, tracking: { ready: true, state: "closed", canStart: false } };
  const no = async () => ({ ok: false as const, error: "This is a sample." });
  return (
    <AdminPage title="OPD, morning" lead="Tuesday, 22 December">
      <OpdAttendance first={first as never} sessionId="s" canWrite bulk={no} csv={no} load={no} decide={no} link={async (id) => ({ ok: true, data: { url: `/icon.svg?${id}`, expiresAt: "" } })} />
    </AdminPage>
  );
}
