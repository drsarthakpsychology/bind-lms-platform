"use client";

import * as React from "react";

import type { CertAttendance } from "@/lib/app-api/contract-practise-admin";
import { certificateAttendance } from "./attendance-action";

/**
 * Attendance next to a certificate, against what the student's batch needs (the
 * admin sets it on Trackers). It only warns; the admin decides. Read again only for students not read yet.
 */
export function useAttendance(picked: readonly { userId: string }[]) {
  const [got, setGot] = React.useState<CertAttendance>({ min: {}, percent: {} });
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
        else if (alive) setGot((g) => ({ min: { ...g.min, ...r.min }, percent: { ...g.percent, ...r.percent } }));
        else for (const id of need) asked.current.delete(id);
      });
    return () => {
      alive = false;
    };
  }, [key]);
  const of = (id: string): number | null | undefined => got.percent[id];
  const min = (id: string) => got.min[id] ?? 0;
  return { min, of, under: (id: string) => typeof of(id) === "number" && of(id)! < min(id) };
}

/** "Attendance 62%, needs 75%" (nothing while it is read). */
export function AttendanceLine({ pct, min }: { pct: number | null | undefined; min: number }) {
  if (pct === undefined) return null;
  const low = pct !== null && pct < min;
  return <p className={low ? "type-caption font-semibold text-status-pending-fg" : "type-caption text-muted-foreground"}>{pct === null ? "No attendance yet" : `Attendance ${pct}%${low ? `, needs ${min}%` : ""}`}</p>;
}
