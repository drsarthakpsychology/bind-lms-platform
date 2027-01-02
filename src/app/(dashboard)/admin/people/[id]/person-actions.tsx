"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, UserPlus } from "lucide-react";
import { STAGES } from "@/lib/crm/stages";
import { convertToStudent, logActivity, setFollowUp, setStage } from "../actions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { ASK_EMAIL, phoneOnly } from "@/lib/people/phone-only";
import { cn } from "@/lib/utils";
import { SaveError, SavedMark } from "@/components/ds/save";
import { useOptimisticSave } from "@/components/admin/optimistic";

const KINDS = [
  { id: "call", label: "Call" },
  { id: "whatsapp", label: "WhatsApp" },
  { id: "meeting", label: "Meeting" },
  { id: "note", label: "Note" },
] as const;

/** Stage, follow-up, and the "log what happened" box (HubSpot-style). */
export function PersonActions({ email, name, stage, followUp, isStudent, v2 = false }: { email: string; name: string; stage: string; followUp: string; isStudent: boolean; v2?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);
  const [msg, setMsg] = React.useState<string | null>(null);
  const [kind, setKind] = React.useState<(typeof KINDS)[number]["id"]>("call");
  const [body, setBody] = React.useState("");
  // Stage and follow-up change on the tap; a failed save puts the old value back and says why under the field.
  const stageSave = useOptimisticSave(stage);
  const followSave = useOptimisticSave(followUp);

  const run = async (fn: () => Promise<{ error: string | null }>, done: string) => {
    setBusy(true);
    setMsg(null);
    const res = await fn().catch(() => ({ error: "Could not reach the server. Nothing was saved. Try again." }));
    setBusy(false);
    setMsg(res.error ?? done);
    if (!res.error) router.refresh();
  };

  return (
    <div className={v2 ? "flex min-w-0 flex-col gap-4" : "space-y-4 rounded-2xl border-2 border-foreground bg-card p-5"}>
      <div className="space-y-1.5">
        <label htmlFor="stage" className={v2 ? "type-small font-semibold" : "text-eyebrow text-muted-foreground"}>Stage</label>
        <select id="stage" value={stageSave.shown} aria-busy={stageSave.busy || undefined} onChange={(e) => { const v = e.target.value; stageSave.commit(v, () => setStage(email, v)); }} className="h-11 w-full rounded-xl border-2 border-foreground bg-card px-3 text-sm font-bold">
          {STAGES.map((s) => (
            <option key={s.id} value={s.id}>{s.label}</option>
          ))}
        </select>
        {stageSave.status === "saved" ? <SavedMark>Stage saved</SavedMark> : null}
        <SaveError message={stageSave.error} />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="follow" className={v2 ? "type-small font-semibold" : "text-eyebrow text-muted-foreground"}>Next follow-up</label>
        <input id="follow" type="date" value={followSave.shown} aria-busy={followSave.busy || undefined} onChange={(e) => { const v = e.target.value; followSave.commit(v, () => setFollowUp(email, v)); }} className="h-11 w-full rounded-xl border-2 border-foreground bg-card px-3 text-sm font-bold" />
        {followSave.status === "saved" ? <SavedMark>{followSave.shown ? "Follow-up set" : "Follow-up cleared"}</SavedMark> : null}
        <SaveError message={followSave.error} />
      </div>

      <div className="space-y-2 border-t-2 border-foreground/10 pt-4">
        <p className={v2 ? "type-small font-semibold" : "text-eyebrow text-muted-foreground"}>Log what happened</p>
        <div role="group" aria-label="Type" className="flex flex-wrap gap-1.5">
          {KINDS.map((k) => (
            <button key={k.id} type="button" aria-pressed={kind === k.id} onClick={() => setKind(k.id)} className={v2 ? cn("h-11 cursor-pointer rounded-md border px-3 type-small font-semibold lg:pointer-fine:h-9", kind === k.id ? "border-foreground bg-foreground text-background" : "border-[var(--ds-card-line)] hover:bg-[var(--ds-tint)]") : cn("h-8 cursor-pointer rounded-full border-2 border-foreground px-3 text-xs font-bold", kind === k.id ? "bg-brand text-brand-foreground" : "bg-card")}>
              {k.label}
            </button>
          ))}
        </div>
        <Textarea aria-label={kind === "note" ? "Note" : "What was said"} value={body} onChange={(e) => setBody(e.target.value)} placeholder={kind === "note" ? "Write a note…" : "What was said? Next step?"} rows={3} />
        <Button
          type="button"
          className="w-full"
          disabled={busy || (kind === "note" && !body.trim())}
          onClick={() => run(async () => { const r = await logActivity(email, kind, body); if (!r.error) setBody(""); return r; }, "Saved to the timeline.")}
        >
          {busy ? <Loader2 className="animate-spin" aria-hidden /> : null} Save
        </Button>
      </div>

      {msg ? <p className={v2 ? "type-small font-semibold [overflow-wrap:anywhere]" : "text-caption font-semibold break-all"} role="status">{msg}</p> : null}
      {!isStudent ? <MakeStudent email={email} name={name} v2={v2} /> : null}
    </div>
  );
}

/** The account of somebody who joins, asked once more, with the setup link copied. */
export function MakeStudent({ email, name, v2 = false }: { email: string; name: string; v2?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);
  const [msg, setMsg] = React.useState<string | null>(null);
  const [asking, setAsking] = React.useState(false);
  const makeStudent = async () => {
    if (busy) return;
    setBusy(true);
    setMsg(null);
    const r = await convertToStudent(email, name).catch(() => ({ error: "Could not reach the server. Reload the page to see if the account was made, then try again.", setupUrl: null }));
    setBusy(false);
    setAsking(false);
    if (r.error) return setMsg(r.error);
    if (r.setupUrl) {
      try {
        await navigator.clipboard.writeText(r.setupUrl);
        setMsg("Student account made. Setup link copied: paste it into WhatsApp.");
      } catch {
        setMsg(`Student account made. Setup link: ${r.setupUrl}`);
      }
    } else setMsg("Student account made, but no setup link. Send it from Students, Logins.");
    router.refresh();
  };

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Button
          type="button"
          variant={v2 ? "outline" : "brand"}
          className="w-full"
          disabled={busy || phoneOnly(email)}
          onClick={() => setAsking(true)}
        >
          <UserPlus aria-hidden /> {phoneOnly(email) ? `Make a student: ${ASK_EMAIL.toLowerCase()}` : "Make them a student"}
        </Button>
      {msg ? <p className={v2 ? "type-small font-semibold [overflow-wrap:anywhere]" : "text-caption font-semibold break-all"} role="status">{msg}</p> : null}

      <Dialog open={asking} onOpenChange={(o) => !busy && setAsking(o)}>
        <DialogContent data-admin-v2={v2 || undefined}>
          <DialogHeader>
            <DialogTitle>Make {name} a student?</DialogTitle>
            <DialogDescription className="[overflow-wrap:anywhere]">
              A student account with full access is made for <b className="text-foreground">{email}</b>. Check the email first.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" disabled={busy} onClick={() => setAsking(false)}>
              Cancel
            </Button>
            <Button type="button" disabled={busy} onClick={() => void makeStudent()}>
              {busy ? <Loader2 className="animate-spin" aria-hidden /> : null} Make a student
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
