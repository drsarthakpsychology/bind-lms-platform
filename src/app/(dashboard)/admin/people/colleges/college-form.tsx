"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MobileBottomSheet } from "@/components/mobile/mobile-bottom-sheet";
import { fieldClass, labelClass } from "@/components/ds/parts";
import { SaveButton, useSaveState } from "@/components/ds/save";
import { COLLEGE_KINDS, SCORE_ASKS, scoreOf, type College, type CollegeKind, type CollegeScore } from "@/lib/app-api/contract-crm";
import { Pick } from "../crm-ui";
import { addCollege, changeCollege } from "./actions";

const NONE: CollegeScore = { need: null, door: null, students: null, distance: null, money: null };
const ANSWERS = SCORE_ASKS.map((q) => ({ ...q, items: q.answers.map((label, i) => ({ id: String(i), label })) }));

/** One college: who, where, the contact person, and the five questions that make the score. */
export function CollegeForm({ college, onClose }: { college?: College; onClose: () => void }) {
  const router = useRouter();
  const save = useSaveState();
  const [f, setF] = React.useState({ name: college?.name ?? "", city: college?.city ?? "", contact: college?.contact ?? "", role: college?.role ?? "", phone: college?.phone ?? "", email: college?.email ?? "" });
  const [kind, setKind] = React.useState<CollegeKind | null>(college?.kind ?? null);
  const [score, setScore] = React.useState<CollegeScore>(college?.score ?? NONE);
  const [openId, setOpenId] = React.useState<string | null>(null);
  const [before] = React.useState(() => JSON.stringify([f, kind, score]));
  const total = scoreOf(score);
  const send = async () => {
    setOpenId(null);
    const ok = await save.run(async () => {
      const r = college ? await changeCollege(college.id, { ...f, kind, score }) : await addCollege({ ...f, kind, score });
      if (r.error) setOpenId(r.openId ?? null);
      return r;
    });
    if (!ok) return;
    onClose();
    router.refresh();
  };
  const text = (key: keyof typeof f, label: string, type = "text", max = 120) => (
    <label className="flex min-w-0 flex-col gap-2">
      <span className={labelClass}>{label}</span>
      <input type={type} value={f[key]} maxLength={max} autoComplete="off" onChange={(e) => setF({ ...f, [key]: e.target.value })} className={fieldClass} />
    </label>
  );
  return (
    <MobileBottomSheet
      open
      onOpenChange={(o) => !o && onClose()}
      title={college ? "Details and score" : "Add a college"}
      typed={JSON.stringify([f, kind, score]) !== before}
      footer={
        <div className="flex flex-col gap-2">
          {save.error ? (
            <p role="alert" className="type-small font-semibold text-destructive">
              {save.error} {openId ? <Link href={`/admin/people/colleges/${openId}`} className="underline underline-offset-4">Open</Link> : null}
            </p>
          ) : null}
          <SaveButton status={save.status} disabled={!f.name.trim()} onClick={() => void send()} className="w-full">Save</SaveButton>
        </div>
      }
    >
      <div data-admin-v2 className="flex min-w-0 flex-col gap-5">
        {text("name", "Name of the college", "text", 200)}
        {text("city", "City", "text", 100)}
        <Pick label="Kind" items={COLLEGE_KINDS} on={kind} onPick={(k) => setKind(kind === k ? null : k)} />
        {text("contact", "Contact person")}
        {text("role", "Their role")}
        {text("phone", "Phone", "tel", 40)}
        {text("email", "Email", "email", 200)}
        <h3 className="border-t border-[var(--ds-hairline)] pt-4 type-h3">{total === null ? "Score" : `Score ${total} of 10`}</h3>
        {ANSWERS.map((q) => (
          <Pick key={q.id} label={q.ask} items={q.items} on={score[q.id] === null ? null : String(score[q.id])} onPick={(v) => setScore({ ...score, [q.id]: String(score[q.id]) === v ? null : Number(v) })} />
        ))}
      </div>
    </MobileBottomSheet>
  );
}
