"use client";

import * as React from "react";

import type { CertAttendance } from "@/lib/app-api/contract-practise-admin";
import { certificateAttendance } from "./attendance-action";

/**
 * Attendance next to a certificate, against what the student's batch needs (the
 * admin sets it on Trackers). It only warns; the admin decides. Read again only for students not read yet.
 */
export function useAttendance(picked: readonly { userId: string }[]) {
  const [got, setGot] = React.useState<CertAttendance>({ min: {}, percent: {}, cases: {} });
  const asked = React.useRef(new Set<string>());
  const key = picked.map((p) => p.userId).join(",");
  React.useEffect(() => {
    const need = key.split(",").filter((id) => id && !asked.current.has(id));
    if (!need.length) return;
    for (const id of need) asked.current.add(id);
    let alive = true;
    void certificateAttendance(need)
      .catch(() => null)
      .then((r) => {
        if (!r) for (const id of need) asked.current.delete(id);
        else if (alive) setGot((g) => ({ min: { ...g.min, ...r.min }, percent: { ...g.percent, ...r.percent }, cases: { ...g.cases, ...r.cases } }));
        else for (const id of need) asked.current.delete(id);
      });
    return () => {
      alive = false;
    };
  }, [key]);
  const of = (id: string): number | null | undefined => got.percent[id];
  const min = (id: string) => got.min[id] ?? 0;
  return { min, of, cases: (id: string) => got.cases?.[id] ?? null, under: (id: string) => typeof of(id) === "number" && of(id)! < min(id) };
}

/** "7 of 8 cases. Attendance 62%, needs 80%" (nothing while it is read). For the admin only: none of it is on the certificate. */
export function AttendanceLine({ pct, min, cases }: { pct: number | null | undefined; min: number; cases?: { done: number; needed: number } | null }) {
  if (pct === undefined) return null;
  const low = pct !== null && pct < min;
  return <p className={low ? "type-caption font-semibold text-status-pending-fg" : "type-caption text-muted-foreground"}>{cases?.needed ? `${cases.done} of ${cases.needed} cases. ` : ""}{pct === null ? "No attendance yet" : `Attendance ${pct}%${low ? `, needs ${min}%` : ""}`}</p>;
}
