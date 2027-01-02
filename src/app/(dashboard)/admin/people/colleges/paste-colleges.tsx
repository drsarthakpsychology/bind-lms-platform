"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { MobileBottomSheet } from "@/components/mobile/mobile-bottom-sheet";
import { fieldClass, labelClass } from "@/components/ds/parts";
import { SaveButton, SaveError, useSaveState } from "@/components/ds/save";
import { COLLEGE_KINDS, crmWord, SKIP_WORDS, type CollegePasted } from "@/lib/app-api/contract-crm";
import { PASTE_CHARS } from "@/lib/crm/colleges";
import { btn, rowList, Status } from "../../_v2/kit";
import { pasteColleges } from "./actions";

const NEEDS = "Name, City, Kind, Contact person, Role, Phone, Email, Notes";

/** Many colleges at once: paste the rows or choose a CSV, look at what was read, then save. Doubles are left out and say so. */
export function PasteColleges({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const save = useSaveState();
  const [text, setText] = React.useState("");
  const [seen, setSeen] = React.useState<CollegePasted | null>(null);
  const ask = async (write: boolean) => {
    const ok = await save.run(async () => {
      if (text.length > PASTE_CHARS) return { error: "That is too much at once. Paste half of it." };
      const r = await pasteColleges(text, write);
      if (r.error !== null) return r;
      const got = { rows: r.rows ?? [], fresh: r.fresh ?? 0, saved: r.saved ?? 0, cut: r.cut ?? 0 };
      if (!write) return void setSeen(got);
      toast.success(`${got.saved} ${got.saved === 1 ? "college" : "colleges"} saved`);
      onClose();
      router.refresh();
    });
    // Looking saves nothing, so the next button must not say "Saved".
    if (ok && !write) save.reset();
  };
  const file = async (f: File | undefined) => {
    if (!f) return;
    setSeen(null);
    setText(await f.text());
  };
  return (
    <MobileBottomSheet
      open
      onOpenChange={(o) => !o && onClose()}
      title={seen ? "Is this right?" : "Add many colleges"}
      typed={Boolean(text.trim())}
      desktop="panel"
      footer={
        <div className="flex flex-col gap-2">
          <SaveError message={save.error} />
          {seen ? (
            <div className="flex gap-2">
              <button type="button" className={`${btn.quiet} h-12 lg:pointer-fine:h-12`} onClick={() => (save.reset(), setSeen(null))}>Back</button>
              <SaveButton status={save.status} disabled={!seen.fresh} onClick={() => void ask(true)} className="flex-1">{seen.fresh ? `Save ${seen.fresh}` : "Nothing new to save"}</SaveButton>
            </div>
          ) : (
            <SaveButton status={save.status} disabled={!text.trim()} onClick={() => void ask(false)} className="w-full">Look at the list</SaveButton>
          )}
        </div>
      }
    >
      <div data-admin-v2 className="flex min-w-0 flex-col gap-4">
        {seen ? (
          <>
            <p className="type-small text-muted-foreground">
              {seen.fresh} new{seen.rows.length - seen.fresh ? `, ${seen.rows.length - seen.fresh} left out` : ""}.{seen.cut ? ` ${seen.cut} more rows did not fit. Paste them after these.` : ""}
            </p>
            <ul aria-label="What was read" className={rowList}>
              {seen.rows.map((r) => (
                <li key={r.line} className="flex min-w-0 flex-col gap-0.5 py-2.5">
                  <span className="type-body font-semibold [overflow-wrap:anywhere]">{r.name || `Row ${r.line}`}</span>
                  <span className="type-small text-muted-foreground [overflow-wrap:anywhere]">{[r.city, crmWord(COLLEGE_KINDS, r.kind), r.contact, r.role, r.phone, r.email, r.note].filter(Boolean).join(" · ") || "Only the name"}</span>
                  {r.skip ? <Status tone="warn">{SKIP_WORDS[r.skip]}</Status> : null}
                </li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <label className="flex min-w-0 flex-col gap-2">
              <span className={labelClass}>Paste the rows here</span>
              <textarea rows={9} value={text} onChange={(e) => setText(e.target.value)} className={fieldClass} />
            </label>
            <p className="type-small text-muted-foreground">One college in a row. Copy them from a sheet with these words on top: {NEEDS}. Only the name is needed.</p>
            <label className={`${btn.quiet} relative cursor-pointer self-start focus-within:ring-2 focus-within:ring-ring`}>
              Choose a CSV file
              <input type="file" accept=".csv,.tsv,.txt,text/csv,text/plain" className="absolute inset-0 cursor-pointer opacity-0" onChange={(e) => void file(e.target.files?.[0])} />
            </label>
          </>
        )}
      </div>
    </MobileBottomSheet>
  );
}
