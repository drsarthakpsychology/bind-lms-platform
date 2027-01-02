"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useOptimisticSave } from "@/components/admin/optimistic";
import { fieldClass, labelClass } from "@/components/ds/parts";
import { SaveButton, SaveError, useSaveState } from "@/components/ds/save";
import { COLLEGE_STAGES, type College, type CollegeChange, type CollegeStage } from "@/lib/app-api/contract-crm";
import { NextPick, Pick } from "../../crm-ui";
import { changeCollege } from "../actions";
import { CollegeActions } from "../colleges-list";

/** On the page of a college: Call and the dots in the head, and below the stage, the next day and a note. Each tap is saved by itself. */
export function CollegeDesk({ c, today, canWrite, part }: { c: College; today: string; canWrite: boolean; part: "head" | "desk" }) {
  const router = useRouter();
  if (part === "head") return <CollegeActions strong c={c} today={today} canWrite={canWrite} onDeleted={() => router.replace("/admin/people/colleges")} />;
  return <Desk c={c} today={today} />;
}

function Desk({ c, today }: { c: College; today: string }) {
  const router = useRouter();
  const stage = useOptimisticSave<CollegeStage>(c.stage);
  const next = useOptimisticSave<string | null>(c.next);
  const noteSave = useSaveState();
  const [note, setNote] = React.useState("");
  const save = (b: CollegeChange) => () => changeCollege(c.id, b);
  const addNote = async () => {
    if (!(await noteSave.run(save({ note })))) return;
    setNote("");
    router.refresh();
  };
  return (
    <div className="flex min-w-0 flex-col gap-5">
      <div className="flex min-w-0 flex-col gap-2">
        <Pick label="Stage" items={COLLEGE_STAGES} on={stage.shown} disabled={stage.busy} onPick={(s) => s !== stage.shown && stage.commit(s, save({ stage: s }))} />
        <SaveError message={stage.error} />
      </div>
      <div className="flex min-w-0 flex-col gap-2">
        <NextPick value={next.shown} today={today} disabled={next.busy || stage.busy} onPick={(d) => next.commit(d, save({ next: d }))} />
        <SaveError message={next.error} />
      </div>
      <div className="flex min-w-0 flex-col gap-2">
        <label className="flex min-w-0 flex-col gap-2">
          <span className={labelClass}>Note</span>
          <textarea rows={2} value={note} maxLength={2000} onChange={(e) => setNote(e.target.value)} className={fieldClass} />
        </label>
        <SaveError message={noteSave.error} />
        <SaveButton status={noteSave.status} disabled={!note.trim()} onClick={() => void addNote()} className="w-full bg-background">Save note</SaveButton>
      </div>
    </div>
  );
}
