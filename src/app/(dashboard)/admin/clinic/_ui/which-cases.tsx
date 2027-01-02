"use client";

import type { ClinicCaseFile } from "@/lib/app-api/contract";

/** Send back: which PDF of the day is wrong. Nothing ticked means all of them. Only for a day with several. */
export function WhichCases({ files, wrong, onChange }: { files: readonly ClinicCaseFile[]; wrong: readonly string[]; onChange: (ids: string[]) => void }) {
  if (files.length < 2) return null;
  return (
    <fieldset className="flex min-w-0 flex-wrap items-center gap-x-4">
      <legend className="type-small font-semibold">Which case is it about? Tick none for all.</legend>
      {files.map((f, i) => (
        <label key={f.paperId} className="flex min-h-11 items-center gap-2 type-small">
          <input type="checkbox" className="size-4" checked={wrong.includes(f.paperId)} onChange={(e) => onChange(e.target.checked ? [...wrong, f.paperId] : wrong.filter((x) => x !== f.paperId))} />
          Case {f.caseNo ?? i + 1}
        </label>
      ))}
    </fieldset>
  );
}
/** The part of the decision that says it. */
export const wrongOf = (ids: readonly string[]): { wrong?: string[] } => (ids.length ? { wrong: [...ids] } : {});
