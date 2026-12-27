"use client";

import * as React from "react";
import { toast } from "sonner";

import type { Res } from "@/components/clinic/result";
import { chipClass, chipRow } from "@/components/ds/parts";
import type { AdminNudge, CallResult, NudgeBody, NudgeKind } from "@/lib/app-api/contract";
import { cn } from "@/lib/utils";
import { Empty, Field, btn, control } from "../_v2/kit";

const KINDS: { key: NudgeKind; name: string }[] = [
  { key: "pdf", name: "OPD PDFs" },
  { key: "assignments", name: "Assignments" },
  { key: "attendance", name: "Low attendance" },
  { key: "quiet", name: "Not opened" },
  { key: "any", name: "Anyone" },
];

export function NudgeDesk({ data, send }: { data: AdminNudge; send: (b: NudgeBody) => Promise<Res<CallResult>> }) {
  const of = (k: NudgeKind) => (k === "any" ? data.students : data.students.filter((s) => s.owes.some((o) => o.key === k)));
  const [kind, setKind] = React.useState<NudgeKind>("pdf");
  // Everyone who owes it is picked already; for Anyone nobody is.
  const [picked, setPicked] = React.useState<ReadonlySet<string>>(() => new Set(of("pdf").map((s) => s.id)));
  // What he wrote for each kind waits while he looks at another one.
  const [wrote, setWrote] = React.useState<Partial<AdminNudge["texts"]>>({});
  const [email, setEmail] = React.useState(false);
  const [find, setFind] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const msg = wrote[kind] ?? data.texts[kind];
  const setMsg = (m: typeof msg) => setWrote({ ...wrote, [kind]: m });
  const list = of(kind);
  const w = find.trim().toLowerCase();
  const shown = w ? list.filter((s) => s.name.toLowerCase().includes(w) || (s.roll ?? "").toLowerCase().includes(w)) : list;
  const all = shown.length > 0 && shown.every((s) => picked.has(s.id));
  const pick = (k: NudgeKind) => {
    setKind(k);
    setPicked(new Set(k === "any" ? [] : of(k).map((s) => s.id)));
    setFind("");
  };
  const go = async () => {
    setBusy(true);
    const r = await send({ kind, userIds: [...picked], title: msg.title.trim(), text: msg.text.trim(), alsoEmail: email }).catch(() => ({ ok: false as const, error: "Could not reach the server. Try again." }));
    setBusy(false);
    if (!r.ok) return void toast.error(r.error);
    toast.success(r.data.message);
    setPicked(new Set());
  };
  return (
    <div className="flex min-w-0 flex-col gap-6">
      <div role="group" aria-label="What is it about?" className={chipRow}>
        {KINDS.map((k) => (
          <button key={k.key} type="button" aria-pressed={k.key === kind} className={cn(chipClass(k.key === kind), "min-h-11")} onClick={() => pick(k.key)}>
            {k.name} {k.key === "any" ? "" : of(k.key).length}
          </button>
        ))}
      </div>
      {list.length > 8 ? (
        <Field label="Find a student">
          <input type="search" value={find} onChange={(e) => setFind(e.target.value)} className={control} />
        </Field>
      ) : null}
      {shown.length ? (
        <div className="flex min-w-0 flex-col border-y border-[var(--ds-hairline)] divide-y divide-[var(--ds-hairline)]">
          <label className="flex min-h-12 cursor-pointer items-center gap-3 py-2 type-body font-semibold">
            <input type="checkbox" className="size-5" checked={all} onChange={() => setPicked(all ? new Set([...picked].filter((id) => !shown.some((s) => s.id === id))) : new Set([...picked, ...shown.map((s) => s.id)]))} />
            Select all {shown.length}
          </label>
          {shown.map((s) => (
            <label key={s.id} className="flex min-h-12 min-w-0 cursor-pointer items-center gap-3 py-2">
              <input
                type="checkbox"
                className="size-5 shrink-0"
                checked={picked.has(s.id)}
                onChange={() => {
                  const next = new Set(picked);
                  if (!next.delete(s.id)) next.add(s.id);
                  setPicked(next);
                }}
              />
              <span className="flex min-w-0 flex-col">
                <span className="type-body font-semibold [overflow-wrap:anywhere]">{s.name}</span>
                <span className="type-small text-muted-foreground [overflow-wrap:anywhere]">{(kind === "any" ? s.owes : s.owes.filter((o) => o.key === kind)).map((o) => o.label).join(". ") || s.roll}</span>
              </span>
            </label>
          ))}
        </div>
      ) : (
        <Empty>{w ? "No student with that name." : "Nobody. All good here."}</Empty>
      )}
      {data.canSend && list.length ? (
        <div className="flex min-w-0 flex-col gap-3">
          <Field label="Title">
            <input value={msg.title} maxLength={140} onChange={(e) => setMsg({ ...msg, title: e.target.value })} className={control} />
          </Field>
          <Field label="Message" hint={kind === "pdf" ? "Each student also gets their own OPD day and last date." : undefined}>
            <textarea rows={3} value={msg.text} maxLength={2000} onChange={(e) => setMsg({ ...msg, text: e.target.value })} className={cn(control, "h-auto min-h-24 py-2")} />
          </Field>
          <label className="flex min-h-11 cursor-pointer items-center gap-3 type-body">
            <input type="checkbox" className="size-5" checked={email} onChange={(e) => setEmail(e.target.checked)} />
            Also send an email
          </label>
          <button type="button" disabled={busy || !picked.size || !msg.title.trim() || !msg.text.trim()} className={cn(btn.primary, "self-start")} onClick={() => void go()}>
            {busy ? "Sending" : `Nudge ${picked.size}`}
          </button>
        </div>
      ) : null}
    </div>
  );
}
