"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import type { Res } from "@/components/clinic/result";
import { btn, control } from "../../_v2/kit";

export type SaveAttendanceMin = (body: { cohortId: string; min: number }) => Promise<Res<{ min: number }>>;

/** The attendance a certificate needs in this batch: the one place it is changed. */
export function AttendanceMin({ cohortId, min, save }: { cohortId: string; min: number; save?: SaveAttendanceMin }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [v, setV] = React.useState(String(min));
  const [err, setErr] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const n = Number(v);
    if (v.trim() === "" || !Number.isInteger(n) || n < 0 || n > 100) return setErr("Write a whole number from 0 to 100.");
    if (n === min) return setOpen(false);
    setBusy(true);
    setErr(null);
    const r = await save!({ cohortId, min: n }).catch(() => ({ ok: false as const, error: "Could not reach the server." }));
    setBusy(false);
    if (!r.ok) return setErr(r.error);
    toast.success(`A certificate now needs ${n}% attendance.`);
    setOpen(false);
    router.refresh();
  }
  return (
    <div className="flex min-w-0 flex-col gap-2 border-y border-[var(--ds-hairline)] py-3">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <p className="type-body">
          Attendance needed for a certificate: <span className="font-semibold type-num">{min}%</span>
        </p>
        {save && !open ? (
          <button type="button" className={btn.quiet} onClick={() => setOpen(true)}>
            Change
          </button>
        ) : null}
      </div>
      {open ? (
        <form onSubmit={submit} className="flex min-w-0 flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 type-small">
            Percent
            <input autoFocus inputMode="numeric" maxLength={3} value={v} onChange={(e) => setV(e.target.value.replace(/\D/g, ""))} className={`${control} w-20`} />
          </label>
          <button type="submit" disabled={busy} className={btn.ink}>
            {busy ? "Saving" : "Save"}
          </button>
          <button type="button" disabled={busy} className={btn.ghost} onClick={() => setOpen(false)}>
            Cancel
          </button>
        </form>
      ) : null}
      {err ? (
        <p role="alert" className="type-small text-status-alert-fg">
          {err}
        </p>
      ) : null}
    </div>
  );
}
