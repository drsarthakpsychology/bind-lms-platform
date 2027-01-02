"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MobileBottomSheet } from "@/components/mobile/mobile-bottom-sheet";
import { fieldClass, labelClass } from "@/components/ds/parts";
import { SaveButton, useSaveState } from "@/components/ds/save";
import { CAME_FROM, type CameFrom } from "@/lib/app-api/contract-crm";
import { addPerson, type AddEmailResult } from "./actions";
import { NextPick, Pick } from "./crm-ui";

/** Somebody who did not fill a form: a name, a number, where they came from, the next day. */
export function AddPerson({ today, onClose }: { today: string; onClose: () => void }) {
  const router = useRouter();
  const save = useSaveState();
  const [name, setName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [from, setFrom] = React.useState<CameFrom>("whatsapp");
  const [next, setNext] = React.useState<string | null>(null);
  const [note, setNote] = React.useState("");
  const [fault, setFault] = React.useState<AddEmailResult | null>(null);
  const send = async () => {
    setFault(null);
    const ok = await save.run(async () => {
      // Without a day they stand with those of today, so nobody is forgotten.
      const r = await addPerson({ name, phone, email, from, next: next ?? today, note });
      if (r.error) setFault(r);
      return r;
    });
    if (!ok) return;
    onClose();
    router.refresh();
  };
  return (
    <MobileBottomSheet
      open
      onOpenChange={(o) => !o && onClose()}
      title="Add a person"
      typed={Boolean(`${name}${phone}${email}${note}`.trim() || next)}
      className="max-w-xl"
      footer={
        <div className="flex flex-col gap-2">
          {save.error ? (
            <p role="alert" className="type-small font-semibold text-destructive">
              {save.error} {fault?.openKey ? <Link href={`/admin/people/${fault.openKey}`} className="underline underline-offset-4">Open</Link> : null}
            </p>
          ) : null}
          <SaveButton status={save.status} disabled={!name.trim() || !(phone.trim() || email.trim())} onClick={() => void send()} className="w-full">Save</SaveButton>
        </div>
      }
    >
      <div data-admin-v2 className="flex min-w-0 flex-col gap-5">
        <label className="flex min-w-0 flex-col gap-2">
          <span className={labelClass}>Name</span>
          <input value={name} maxLength={160} autoComplete="off" onChange={(e) => setName(e.target.value)} className={fieldClass} />
        </label>
        <div className="grid min-w-0 gap-5 sm:grid-cols-2">
          <label className="flex min-w-0 flex-col gap-2">
            <span className={labelClass}>Mobile number</span>
            <input type="tel" value={phone} maxLength={40} autoComplete="off" onChange={(e) => setPhone(e.target.value)} className={fieldClass} />
          </label>
          <label className="flex min-w-0 flex-col gap-2">
            <span className={labelClass}>Email, if you have it</span>
            <input type="email" value={email} maxLength={200} autoComplete="off" onChange={(e) => setEmail(e.target.value)} className={fieldClass} />
          </label>
        </div>
        <Pick label="Came from" items={CAME_FROM} on={from} onPick={setFrom} />
        <NextPick value={next} today={today} onPick={setNext} />
        <label className="flex min-w-0 flex-col gap-2">
          <span className={labelClass}>A few words</span>
          <textarea rows={2} value={note} maxLength={2000} onChange={(e) => setNote(e.target.value)} className={fieldClass} />
        </label>
      </div>
    </MobileBottomSheet>
  );
}
