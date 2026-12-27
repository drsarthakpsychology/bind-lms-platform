"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Archive, Loader2, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MobileBottomSheet } from "@/components/mobile/mobile-bottom-sheet";
import { deleteBatchForGood, deletePersonAccount, endBatchKeep, previewDelete, removePersonAccess, reopenBatch, restorePersonAccess } from "@/app/(dashboard)/admin/remove/actions";
import type { EndPreview, Staying } from "@/lib/people/end";
import { BATCH_WORDS, nameMatches, REMOVE_WORDS, STAYING_WORDS, stayingLine } from "@/lib/people/removal-rules";

export type EndTarget = {
  kind: "student" | "batch";
  id: string;
  name: string;
  /** The word to type to delete (their name, or their email when no name). */
  confirmWord: string;
  /** "removed" (a student) or "ended" (a batch) can be reopened. */
  ended: boolean;
  /** Set when this comes from an app deletion request. */
  requestId?: string | null;
};

type Step = "menu" | "end" | "delete" | "reopen";

function Lines({ title, items, keep }: { title: string; items: readonly string[]; keep?: boolean }) {
  if (!items.length) return null;
  return (
    <div className="space-y-1">
      <p className="type-caption font-semibold text-muted-foreground">{title}</p>
      <ul className="space-y-1">
        {items.map((t) => (
          <li key={t} className="flex gap-2 type-small">
            <span aria-hidden className={keep ? "text-status-success-fg" : "text-muted-foreground"}>
              {keep ? "✓" : "•"}
            </span>
            <span>{t}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** What would be deleted, in numbers. */
function Counts({ kind, got }: { kind: EndTarget["kind"]; got: EndPreview | { error: string } | null }) {
  if (!got) return <p className="flex items-center gap-2 type-small text-muted-foreground"><Loader2 className="size-4 animate-spin" aria-hidden /> Counting what will be deleted</p>;
  if ("error" in got) return <p role="alert" className="type-small text-status-alert-fg">{got.error}</p>;
  const rows = [...(kind === "batch" ? [{ label: "Students, completely", n: got.students }] : []), ...got.counts];
  return (
    <div className="space-y-2" data-testid="delete-counts">
      <p className="type-caption font-semibold text-muted-foreground">Will be deleted</p>
      {rows.length ? (
        <dl className="divide-y divide-[var(--ds-hairline)] rounded-md border border-[var(--ds-card-line)] px-3">
          {rows.map((r) => (
            <div key={r.label} className="flex items-baseline justify-between gap-3 py-2 type-small">
              <dt>{r.label}</dt>
              <dd className="font-bold tabular-nums">{r.n.toLocaleString("en-IN")}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="type-small">Their account. No records were saved.</p>
      )}
      {kind === "batch" && got.stay ? <p className="type-small">{got.stay} {got.stay === 1 ? "person keeps their" : "people keep their"} account. What they did in this batch is deleted with it.</p> : null}
    </div>
  );
}

/** The people who stay but would lose their records: names and numbers, the safe way first, then a separate tick. */
function StayingBox({ staying, ended, ticked, onTick, onKeep, disabled }: { staying: Staying[]; ended: boolean; ticked: boolean; onTick: (v: boolean) => void; onKeep: () => void; disabled: boolean }) {
  return (
    <div className="space-y-3 rounded-lg border-2 border-status-alert-fg p-3" data-testid="staying">
      <p className="type-small font-bold">{STAYING_WORDS.title}</p>
      <ul className="max-h-48 space-y-1 overflow-y-auto">
        {staying.map((s) => (
          <li key={s.id} className="type-small">
            <span className="font-semibold">{s.name}</span>: {stayingLine(s)}
          </li>
        ))}
      </ul>
      <p className="type-small">{ended ? STAYING_WORDS.ended : STAYING_WORDS.safe}</p>
      {ended ? null : (
        <Button type="button" className="w-full" disabled={disabled} onClick={onKeep} data-testid="staying-keep">
          {STAYING_WORDS.keep}
        </Button>
      )}
      <label className="flex min-h-11 items-start gap-2 type-small">
        <input type="checkbox" className="mt-0.5 size-5 shrink-0" checked={ticked} disabled={disabled} onChange={(e) => onTick(e.target.checked)} data-testid="staying-tick" />
        <span>{STAYING_WORDS.tick}</span>
      </label>
    </div>
  );
}

/**
 * The one sheet for ending a student or a batch. Two different choices: end
 * and keep certificates and records (Reopen undoes it), or end and delete
 * everything for good (shows the numbers, needs the name typed). The server
 * checks every rule again. A batch delete works in short runs and goes on by
 * itself; closing the page is safe, pressing Delete again finishes it.
 */
export function EndSheet({ target, open, onOpenChange, start }: { target: EndTarget; open: boolean; onOpenChange: (o: boolean) => void; start?: Step }) {
  const router = useRouter();
  const batch = target.kind === "batch";
  const first: Step = start ?? (target.ended ? "reopen" : "menu");
  const [step, setStep] = useState<Step>(first);
  const [note, setNote] = useState("");
  const [typed, setTyped] = useState("");
  const [erase, setErase] = useState(false);
  const [counts, setCounts] = useState<EndPreview | { error: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [left, setLeft] = useState<number | null>(null);
  const [pending, startTransition] = useTransition();

  // The answer of the server also loads the page afresh. The row or page this sheet stands in can be gone by then
  // (a deleted student), and the sheet with it: the last words are then said as a notice, never lost.
  const unread = useRef<(() => void) | null>(null);
  const here = useRef(true);
  useEffect(() => {
    here.current = true;
    return () => {
      here.current = false;
      // After the next frame: a sheet that only moved (development) is here again.
      setTimeout(() => {
        if (here.current) return;
        unread.current?.();
        unread.current = null;
      });
    };
  }, []);
  function tell(text: string, bad = false) {
    const say = () => void (bad ? toast.error(text, { duration: 20_000 }) : toast.success(text, { duration: 10_000 }));
    if (here.current) unread.current = say;
    else say();
  }

  const counting = open && step === "delete" && !done;
  useEffect(() => {
    if (!counting) return;
    let live = true;
    void previewDelete(target.kind, target.id)
      .catch(() => ({ error: "Could not count what would be deleted. Check your internet, then try again." }))
      .then((r) => {
        if (live) setCounts(r);
      });
    return () => {
      live = false;
    };
  }, [counting, target.kind, target.id]);

  function close(o: boolean) {
    // While a batch is being deleted the sheet stays, so its progress is seen.
    if (!o && pending) return;
    if (!o) {
      unread.current = null;
      setStep(first);
      setNote("");
      setTyped("");
      setErase(false);
      setCounts(null);
      setError(null);
      setWarning(null);
      setDone(null);
      setLeft(null);
    }
    onOpenChange(o);
  }

  const words = step === "menu" ? null : step === "reopen" ? REMOVE_WORDS.restore : batch ? BATCH_WORDS[step === "end" ? "end" : "delete"] : REMOVE_WORDS[step === "end" ? "remove" : "delete"];
  const staying = counts && !("error" in counts) ? (counts.staying ?? []) : [];
  const canDelete = nameMatches(typed, { name: target.confirmWord, email: null }) && counts !== null && !("error" in counts) && (!staying.length || erase);

  async function act(): Promise<{ error: string | null; warning?: string }> {
    if (step === "end") return batch ? endBatchKeep(target.id) : removePersonAccess(target.id, note);
    if (step === "reopen") return batch ? reopenBatch(target.id) : restorePersonAccess(target.id);
    if (!batch) return deletePersonAccount(target.id, typed, target.requestId ?? null, false);
    for (;;) {
      const r = await deleteBatchForGood(target.id, typed, erase);
      if (r.error || r.done || r.warning) return { error: r.error, warning: r.warning };
      setLeft(r.left);
    }
  }

  function run() {
    setError(null);
    setWarning(null);
    startTransition(async () => {
      try {
        const r = await act();
        if (r.error) return setError(r.error);
        // Not all of the batch is gone: never "Done". The sheet stays, with Delete to press again.
        if (r.warning && batch) {
          setLeft(null);
          setError(r.warning);
          router.refresh();
          return;
        }
        // Done, but not all of it: say so.
        if (r.warning) setWarning(r.warning);
        const said = (step === "end" ? `${target.name} has ended. ${batch ? "Everything is kept." : "The records are kept, the coming OPD days are free."} Reopen it any time.` : step === "reopen" ? `${target.name} is open again.` : `${target.name} and everything of ${batch ? "the batch" : "theirs"} is deleted.`);
        setDone(said);
        tell(r.warning ?? said, Boolean(r.warning));
        // Their own page is gone: go to the list, not to "not found".
        if (step === "delete" && !r.warning && window.location.pathname.endsWith(`/${target.id}`)) return router.replace(batch ? "/admin/cohorts" : "/admin/students");
        router.refresh();
      } catch {
        setError(step === "delete" && batch ? "The connection dropped. The batch stays ended and hidden. Press Delete again to finish." : "Could not reach the server. Nothing was changed. Check your internet, then try again.");
      }
    });
  }

  const title = done ? (warning && step === "delete" ? "Not finished" : "Done") : step === "menu" ? `End ${target.name}` : step === "end" ? `End ${target.name} and keep the records?` : step === "delete" ? `Delete ${target.name} for good?` : `Reopen ${target.name}?`;
  const footer = done ? (
    <Button type="button" className="w-full" onClick={() => close(false)}>
      Close
    </Button>
  ) : step === "menu" ? undefined : (
    <div className="flex flex-col gap-2">
      <Button type="button" variant={step === "delete" ? "destructive" : "default"} className="w-full" disabled={pending || (step === "delete" && !canDelete)} data-testid="remove-confirm" onClick={run}>
        {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
        {step === "end" ? "End and keep records" : step === "reopen" ? "Reopen" : pending && left !== null ? `Deleting, ${left} left` : pending ? "Deleting" : "Delete everything for good"}
      </Button>
      <Button type="button" variant="outline" className="w-full" disabled={pending} onClick={() => (start || target.ended ? close(false) : setStep("menu"))}>
        {start || target.ended ? "Cancel" : "Back"}
      </Button>
    </div>
  );

  return (
    <MobileBottomSheet open={open} onOpenChange={close} title={title} footer={footer}>
      {error ? <p role="alert" className="mb-3 type-small text-status-alert-fg">{error}</p> : null}
      {done && warning ? (
        <p role="alert" className="type-small text-status-alert-fg">{warning}</p>
      ) : done ? (
        <p role="status" className="type-small">{done}</p>
      ) : step === "menu" ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <button type="button" data-testid="remove-pick-access" onClick={() => setStep("end")} className="flex w-full flex-col gap-2 rounded-lg border-2 border-foreground bg-card p-4 text-left transition-colors hover:bg-accent">
            <Archive className="size-6" aria-hidden />
            <span className="type-body font-bold">{REMOVE_WORDS.remove.title}</span>
            <span className="type-small text-muted-foreground">{batch ? "Out of every list. Nothing is deleted. Reopen brings it all back." : "Out of every list. Records are kept, and Reopen brings them back. Their coming OPD days become free for others and do not come back."}</span>
          </button>
          <button type="button" data-testid="remove-pick-delete" onClick={() => setStep("delete")} className="flex w-full flex-col gap-2 rounded-lg border-2 border-status-alert-fg bg-card p-4 text-left transition-colors hover:bg-accent">
            <Trash2 className="size-6 text-status-alert-fg" aria-hidden />
            <span className="type-body font-bold text-status-alert-fg">{REMOVE_WORDS.delete.title}</span>
            <span className="type-small text-muted-foreground">Certificates and records go too. This cannot be undone.</span>
          </button>
        </div>
      ) : words ? (
        <div className="space-y-4">
          {step === "delete" ? <Counts kind={target.kind} got={counts} /> : null}
          {step === "delete" && staying.length ? <StayingBox staying={staying} ended={target.ended} ticked={erase} onTick={setErase} onKeep={() => setStep("end")} disabled={pending} /> : null}
          <Lines title="This will" items={words.does} />
          <Lines title="Kept" items={words.keeps} keep />
          <p className="type-small font-semibold">{step === "reopen" && batch ? "Everything is there as it was." : words.after}</p>
          {step === "end" && !batch ? (
            <div className="space-y-1.5">
              <label htmlFor="remove-note" className="type-small font-medium">Why? (only admins see this)</label>
              <Input id="remove-note" value={note} maxLength={200} onChange={(e) => setNote(e.target.value)} placeholder="For example: left the course" />
            </div>
          ) : null}
          {step === "delete" ? (
            <div className="space-y-1.5">
              <label htmlFor="remove-typed" className="type-small font-medium">
                Type <span className="font-bold">{target.confirmWord}</span> to confirm
              </label>
              <Input id="remove-typed" value={typed} autoComplete="off" disabled={pending} onChange={(e) => setTyped(e.target.value)} data-testid="remove-typed" />
            </div>
          ) : null}
        </div>
      ) : null}
    </MobileBottomSheet>
  );
}

/** The button that opens the sheet: on a person's page, a batch's page or a list row. */
export function EndButton({ target, label, start }: { target: EndTarget; label?: string; start?: Step }) {
  const [open, setOpen] = useState(false);
  const reopen = target.ended && start !== "delete";
  return (
    <>
      <Button type="button" variant={reopen ? "outline" : "danger"} onClick={() => setOpen(true)} className="min-h-11" data-testid="remove-open">
        {reopen ? <RotateCcw className="size-4" aria-hidden /> : start === "delete" ? <Trash2 className="size-4" aria-hidden /> : <Archive className="size-4" aria-hidden />}
        {label ?? (reopen ? "Reopen" : target.kind === "batch" ? "End batch" : "End student")}
      </Button>
      <EndSheet target={target} open={open} onOpenChange={setOpen} start={start} />
    </>
  );
}
