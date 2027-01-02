"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useOptimisticSave } from "@/components/admin/optimistic";
import { fieldClass, labelClass } from "@/components/ds/parts";
import { SaveButton, SavedMark, SaveError, useSaveState } from "@/components/ds/save";
import { CAME_FROM, CRM_SQL_NEEDED, LOST_REASONS, STEPS, type CameFrom, type LostReason, type PersonCrmBody, type Step } from "@/lib/app-api/contract-crm";
import { changePerson } from "../actions";
import { NextPick, Pick } from "../crm-ui";
import { MakeStudent } from "./person-actions";

/** On the page of a person: the step, the next day, where they came from, a note. Each tap is saved by itself. */
export function PersonDesk({ email, name, step, lost, next, from, today, isStudent, crmReady }: { email: string; name: string; step: Step; lost: LostReason | null; next: string | null; from: CameFrom; today: string; isStudent: boolean; crmReady: boolean }) {
  const router = useRouter();
  const stepSave = useOptimisticSave<Step>(step);
  const reasonSave = useOptimisticSave<LostReason | null>(lost);
  const nextSave = useOptimisticSave<string | null>(next);
  const fromSave = useOptimisticSave<CameFrom>(from);
  const noteSave = useSaveState();
  const [note, setNote] = React.useState("");
  const save = (b: PersonCrmBody) => () => changePerson(email, b);
  const steps = STEPS.filter((s) => s.id !== "paid" && (crmReady || s.id !== "visit"));
  const addNote = async () => {
    if (!(await noteSave.run(save({ note })))) return;
    setNote("");
    router.refresh();
  };
  return (
    <div className="flex min-w-0 flex-col gap-5">
      {step === "paid" ? null : (
        <div className="flex min-w-0 flex-col gap-3">
          <Pick label="Step" items={steps} on={stepSave.shown} disabled={stepSave.busy} onPick={(s) => s !== stepSave.shown && s !== "paid" && stepSave.commit(s, save({ step: s }))} />
          {stepSave.shown === "lost" ? <Pick label="Why" items={LOST_REASONS} on={reasonSave.shown} disabled={reasonSave.busy || stepSave.busy} onPick={(r) => reasonSave.commit(r, save({ step: "lost", reason: r }))} /> : null}
          <SaveError message={stepSave.error ?? reasonSave.error} />
        </div>
      )}
      <div className="flex min-w-0 flex-col gap-2">
        <NextPick value={nextSave.shown} today={today} disabled={nextSave.busy} onPick={(d) => nextSave.commit(d, save({ next: d }))} />
        <SaveError message={nextSave.error} />
      </div>
      <label className="flex min-w-0 flex-col gap-2">
        <span className={labelClass}>Came from</span>
        <select value={fromSave.shown} disabled={!crmReady || fromSave.busy} onChange={(e) => { const v = e.target.value as CameFrom; fromSave.commit(v, save({ from: v })); }} className={fieldClass}>
          {CAME_FROM.map((x) => (
            <option key={x.id} value={x.id}>{x.label}</option>
          ))}
        </select>
        {crmReady ? fromSave.status === "saved" ? <SavedMark /> : null : <span className="type-caption text-muted-foreground">{CRM_SQL_NEEDED}</span>}
        <SaveError message={fromSave.error} />
      </label>
      <div className="flex min-w-0 flex-col gap-2">
        <label className="flex min-w-0 flex-col gap-2">
          <span className={labelClass}>Note</span>
          <textarea rows={2} value={note} maxLength={2000} onChange={(e) => setNote(e.target.value)} className={fieldClass} />
        </label>
        <SaveError message={noteSave.error} />
        <SaveButton status={noteSave.status} disabled={!note.trim()} onClick={() => void addNote()} className="w-full bg-background">Save note</SaveButton>
      </div>
      {isStudent ? null : <MakeStudent email={email} name={name} v2 />}
    </div>
  );
}
