"use client";

import * as React from "react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import type { LabMark, LabMarkRow } from "@/lib/lab/marks";

type Save = (id: string, field: keyof LabMark, on: boolean) => Promise<LabMark | null>;

function MarkRow({ row, canWrite, save }: { row: LabMarkRow; canWrite: boolean; save: Save }) {
  const [mark, setMark] = React.useState<LabMark>({ hidden: row.hidden, checked: row.checked });
  const [busy, setBusy] = React.useState(false);

  async function set(field: keyof LabMark, on: boolean) {
    if (busy) return;
    const before = mark;
    setMark({ ...before, [field]: on });
    setBusy(true);
    const saved = await save(row.id, field, on).catch(() => null);
    setBusy(false);
    setMark(saved ?? before);
    if (!saved) toast.error("Not saved. The switch went back. Try again.");
    else if (field === "hidden") toast.success(on ? `${row.title} is hidden from students. Their work is kept.` : `Students can see ${row.title}.`);
  }

  const one = (label: string, value: boolean, onChange: (v: boolean) => void) => (
    <label className="flex min-h-11 items-center gap-3 type-small">
      <Switch checked={value} disabled={!canWrite || busy} onCheckedChange={onChange} aria-label={`${row.title}: ${label}`} />
      {label}
    </label>
  );

  return (
    <li className="flex min-w-0 flex-col gap-1 py-3 md:flex-row md:items-center md:justify-between md:gap-6">
      <p className="min-w-0 type-body font-semibold [overflow-wrap:anywhere]">{row.title}</p>
      <div className="flex flex-wrap gap-x-6">
        {one("Show to students", !mark.hidden, (v) => void set("hidden", !v))}
        {one("Checked by a teacher", mark.checked, (v) => void set("checked", v))}
      </div>
    </li>
  );
}

/** Every Lab experiment with its two switches. Each change saves at once. */
export function MarksList({ rows, canWrite, save }: { rows: LabMarkRow[]; canWrite: boolean; save: Save }) {
  return (
    <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
      {rows.map((r) => (
        <MarkRow key={r.id} row={r} canWrite={canWrite} save={save} />
      ))}
    </ul>
  );
}
