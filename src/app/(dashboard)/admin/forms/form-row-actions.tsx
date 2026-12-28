"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreHorizontal } from "lucide-react";
import { btn as kitBtn } from "../_v2/kit";
import { duplicateForm, removeForm, setFormOpen } from "./actions";
import { SaveError, SAVE_FAILED } from "@/components/ds/save";
import { useOptimisticSave } from "@/components/admin/optimistic";

const btn = "inline-flex min-h-11 items-center rounded-md border-2 border-foreground bg-card px-4 text-sm font-bold hover:bg-accent disabled:opacity-50";

/**
 * Super Admin buttons for one form: edit, open or close, copy, delete.
 * Open and close say so with Undo. Delete removes an empty form for good, so
 * that one asks first; a form with answers is closed instead (its answers are never deleted
 * from here), and the toast says so with Undo.
 */
export function FormRowActions({ id, title, active, responses, afterDelete, v2 = false }: { id: string; title: string; active: boolean; responses: number; afterDelete?: string; /** New design: one quiet "More" menu. */ v2?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  // Open or close answers on the tap; a failed save flips it back and says why.
  const open = useOptimisticSave(active);
  const isOpen = open.shown;
  const [asking, setAsking] = React.useState(false);
  // With answers it is only closed, and Undo opens it again: nothing to ask.
  const askOrRemove = () => (responses > 0 ? void remove() : setAsking(true));

  function toggle(next = !isOpen, undo = true) {
    if (busy !== null || open.busy) return;
    setError(null);
    open.commit(next, async () => {
      const res = await setFormOpen(id, next);
      if (!res.error) toast.success(next ? "Form open. It takes answers now." : "Form closed. No new answers.", undo ? { duration: 8000, action: { label: "Undo", onClick: () => toggle(!next, false) } } : undefined);
      return res;
    });
  }

  async function copy() {
    if (busy !== null) return;
    setError(null);
    setBusy("copy");
    const res = await duplicateForm(id).catch(() => ({ error: SAVE_FAILED, id: null }));
    setBusy(null);
    if (res.error || !res.id) setError(`No copy made. ${res.error ?? "Could not copy the form."}`);
    else {
      toast.success("Copy made. It is closed until you open it.");
      router.push(`/admin/forms/${res.id}/edit`);
    }
  }

  async function remove() {
    if (busy !== null) return;
    setError(null);
    setBusy("delete");
    const wasOpen = isOpen;
    // `true`: a form with answers is closed, never deleted. An empty one was asked about in the window.
    const res = await removeForm(id, true).catch(() => ({ error: SAVE_FAILED, outcome: undefined }));
    setBusy(null);
    setAsking(false);
    if (res.error) return setError(`Not deleted. ${res.error}`);
    // "needs_confirm": an answer came in while deleting. The form is closed, not deleted; stay here.
    if (res.outcome === "archived" || res.outcome === "needs_confirm") {
      toast.success(`"${title}" has answers, so it was closed, not deleted. Every answer is kept.`, wasOpen ? { duration: 8000, action: { label: "Undo", onClick: () => toggle(true, false) } } : undefined);
      router.refresh();
    } else {
      toast.success("Form deleted");
      if (afterDelete) router.push(afterDelete);
      else router.refresh();
    }
  }

  const ask = (
    <Dialog open={asking} onOpenChange={(o) => busy === null && setAsking(o)}>
      <DialogContent data-admin-v2={v2 || undefined}>
        <DialogHeader>
          <DialogTitle className="[overflow-wrap:anywhere]">Delete &quot;{title}&quot;?</DialogTitle>
          <DialogDescription>It has no answers. It is deleted for good, and a link you already shared stops working.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <button type="button" className={kitBtn.quiet} disabled={busy !== null} onClick={() => setAsking(false)}>
            Cancel
          </button>
          <button type="button" className={kitBtn.danger} disabled={busy !== null} onClick={() => void remove()}>
            {busy === "delete" ? "Deleting…" : "Delete form"}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );

  if (v2) {
    return (
      <>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button type="button" className={`${kitBtn.ghost} w-11 px-0 lg:pointer-fine:w-9`} aria-label={`More for ${title}`} disabled={busy !== null}>
              <MoreHorizontal aria-hidden />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-48">
            <DropdownMenuItem asChild className="min-h-11 lg:pointer-fine:min-h-9">
              <Link href={`/admin/forms/${id}/edit`}>Edit</Link>
            </DropdownMenuItem>
            <DropdownMenuItem className="min-h-11 lg:pointer-fine:min-h-9" onSelect={() => toggle()}>{isOpen ? "Close form" : "Open form"}</DropdownMenuItem>
            <DropdownMenuItem className="min-h-11 lg:pointer-fine:min-h-9" onSelect={() => void copy()}>Make a copy</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" className="min-h-11 lg:pointer-fine:min-h-9" onSelect={askOrRemove}>Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <SaveError message={open.error ? `Not changed. ${open.error}` : error} />
        {ask}
      </>
    );
  }

  return (
    <>
      <Link href={`/admin/forms/${id}/edit`} className={btn}>
        Edit
      </Link>
      <button type="button" className={btn} disabled={busy !== null} aria-busy={open.busy || undefined} onClick={() => toggle()}>
        {isOpen ? "Close form" : "Open form"}
      </button>
      <button type="button" className={btn} disabled={busy !== null} onClick={copy}>
        {busy === "copy" ? "Copying…" : "Make a copy"}
      </button>
      <button
        type="button"
        className="inline-flex min-h-11 items-center rounded-md border-2 border-destructive bg-card px-4 text-sm font-bold text-destructive hover:bg-status-alert-bg disabled:opacity-50"
        disabled={busy !== null}
        onClick={askOrRemove}
      >
        {busy === "delete" ? (responses > 0 ? "Closing…" : "Deleting…") : "Delete"}
      </button>

      <SaveError message={open.error ? `Not changed. ${open.error}` : error} className="basis-full" />
      {ask}
    </>
  );
}
