"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import type { ConcernNotes } from "@/lib/app-api/contract-practise-admin";
import { useDraft } from "@/lib/hooks/use-draft";
import { cn } from "@/lib/utils";
import { closeConcernAction, noteOnConcern } from "../inbox/actions";
import { Field, More, RowItem, Rows, btn, control } from "../_v2/kit";

const LOST = { error: "Could not reach the server. Try again." };

/** Under a private concern: the admins' own notes, and closing it without a reply. */
export function ConcernTools({ id, viewerId, notes, canClose, listHref }: { id: string; viewerId: string; /** With the day in words. Null: no notes box. */ notes: (Pick<ConcernNotes, "canWrite"> & { notes: (ConcernNotes["notes"][number] & { when: string })[] }) | null; canClose: boolean; listHref: string }) {
  const router = useRouter();
  const draft = useDraft(`concern-note:${viewerId}:${id}`);
  const [why, setWhy] = React.useState("");
  const [pending, start] = React.useTransition();
  const save = () =>
    start(async () => {
      const r = await noteOnConcern(id, draft.value).catch(() => LOST);
      if (r.error) return void toast.error(r.error);
      draft.clear();
      toast.success("Note saved. Only admins see it.");
      router.refresh();
    });
  const close = () =>
    start(async () => {
      const r = await closeConcernAction(id, why).catch(() => LOST);
      if (r.error) return void toast.error(r.error);
      toast.success("Closed. The student is told.");
      router.push(listHref);
    });
  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-5)]">
      {notes ? (
        <section aria-label="Only admins see this" className="flex min-w-0 flex-col gap-3 rounded-[var(--ds-radius)] bg-[var(--ds-tint)] p-3">
          <h2 className="type-h3">Only admins see this</h2>
          {notes.notes.length ? (
            <Rows label="Notes">
              {notes.notes.map((n) => (
                <RowItem key={n.id}>
                  <span className="type-small text-muted-foreground">
                    {n.author}, {n.when}
                  </span>
                  <span className="type-body whitespace-pre-line [overflow-wrap:anywhere]">{n.body}</span>
                </RowItem>
              ))}
            </Rows>
          ) : notes.canWrite ? null : (
            <p className="type-small text-muted-foreground">No notes.</p>
          )}
          {notes.canWrite ? (
            <form
              className="flex min-w-0 flex-col gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                save();
              }}
            >
              <Field label="Note for the admins">
                <textarea rows={2} maxLength={2000} value={draft.value} onChange={(e) => draft.setValue(e.target.value)} className={cn(control, "h-auto min-h-20 py-2")} />
              </Field>
              <button type="submit" disabled={pending || !draft.value.trim()} className={cn(btn.quiet, "w-fit")}>
                Save the note
              </button>
            </form>
          ) : null}
        </section>
      ) : null}
      {canClose ? (
        <More summary="Close without a reply">
          <form
            className="flex min-w-0 flex-col gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              close();
            }}
          >
            <Field label="Why? The student reads this" hint="You can leave it empty.">
              <textarea rows={2} maxLength={300} value={why} onChange={(e) => setWhy(e.target.value)} className={cn(control, "h-auto min-h-20 py-2")} />
            </Field>
            <button type="submit" disabled={pending} className={cn(btn.quiet, "w-fit")}>
              Close it
            </button>
          </form>
        </More>
      ) : null}
    </div>
  );
}
