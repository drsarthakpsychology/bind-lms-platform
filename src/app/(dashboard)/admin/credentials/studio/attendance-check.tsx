"use client";

import * as React from "react";

import type { CertAttendance } from "@/lib/app-api/contract-practise-admin";
import { certificateAttendance } from "./attendance-action";

/**
 * Attendance next to a certificate, against what the student's batch needs (the
 * admin sets it on Trackers). It only warns; the admin decides. Read again only for students not read yet.
 */
export function useAttendance(picked: readonly { userId: string }[], cohortId: string | null = null) {
  // Kept per batch: the same student can have another number in another batch.
  const [got, setGot] = React.useState<Record<string, CertAttendance>>({});
  const asked = React.useRef(new Set<string>());
  const batch = cohortId ?? "";
  const key = picked.map((p) => p.userId).join(",");
  React.useEffect(() => {
    const tag = (id: string) => `${batch}|${id}`;
    const need = key.split(",").filter((id) => id && !asked.current.has(tag(id)));
    if (!need.length) return;
    for (const id of need) asked.current.add(tag(id));
    void certificateAttendance(need, batch || null)
      .catch(() => null)
      .then((r) => {
        // Kept even when more were picked meanwhile: they are not asked for again.
        if (r) setGot((g) => ({ ...g, [batch]: { min: { ...g[batch]?.min, ...r.min }, percent: { ...g[batch]?.percent, ...r.percent } } }));
        else for (const id of need) asked.current.delete(tag(id));
      });
  }, [key, batch]);
  const of = (id: string): number | null | undefined => got[batch]?.percent[id];
  const min = (id: string) => got[batch]?.min[id] ?? 0;
  return { min, of, under: (id: string) => typeof of(id) === "number" && of(id)! < min(id) };
}

/** "Attendance 62%, needs 80%" (nothing while it is read). */
export function AttendanceLine({ pct, min }: { pct: number | null | undefined; min: number }) {
  if (pct === undefined) return null;
  const low = pct !== null && pct < min;
  return <p className={low ? "type-caption font-semibold text-status-pending-fg" : "type-caption text-muted-foreground"}>{pct === null ? "No attendance yet" : `Attendance ${pct}%${low ? `, needs ${min}%` : ""}`}</p>;
}
