"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreHorizontal } from "lucide-react";
import { btn as kitBtn } from "../_v2/kit";
import { duplicateForm, removeForm, setFormOpen } from "./actions";
import { SaveError, SAVE_FAILED } from "@/components/ds/save";
import { useOptimisticSave } from "@/components/admin/optimistic";

const btn = "inline-flex min-h-11 items-center rounded-md border-2 border-foreground bg-card px-4 text-sm font-bold hover:bg-accent disabled:opacity-50";

/** Super Admin buttons for one form: edit, open or close, copy, delete. */
export function FormRowActions({ id, title, active, responses, afterDelete, v2 = false }: { id: string; title: string; active: boolean; responses: number; afterDelete?: string; /** New design: one quiet "More" menu. */ v2?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = React.useState<string | null>(null);
  const [confirm, setConfirm] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  // Open or close answers on the tap; a failed save flips it back and says why.
  const open = useOptimisticSave(active);
  const isOpen = open.shown;

  function toggle() {
    if (busy !== null || open.busy) return;
    setError(null);
    const next = !isOpen;
    open.commit(next, async () => {
      const res = await setFormOpen(id, next);
      if (!res.error) toast.success(next ? "Form open" : "Form closed");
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

  async function remove(confirmed: boolean) {
    if (busy !== null) return;
    setError(null);
    setBusy("delete");
    const res = await removeForm(id, confirmed).catch(() => ({ error: SAVE_FAILED, outcome: undefined }));
    setBusy(null);
    if (res.error) {
      setConfirm(false);
      return setError(`Not deleted. ${res.error}`);
    }
    if (res.outcome === "needs_confirm") return setConfirm(true);
    setConfirm(false);
    if (res.outcome === "archived") {
      toast.success("Form closed. All answers are kept.");
      router.refresh();
    } else {
      toast.success("Form deleted");
      if (afterDelete) router.push(afterDelete);
      else router.refresh();
    }
  }

  const dialog = (
    <Dialog open={confirm} onOpenChange={setConfirm}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>This form has answers</DialogTitle>
          <DialogDescription>
            {`"${title}" has answers, so it will not be deleted. It will be closed instead: no new answers, and every old answer stays here.`}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <button type="button" className={kitBtn.quiet} onClick={() => setConfirm(false)}>
            Cancel
          </button>
          <button type="button" className={kitBtn.danger} disabled={busy === "delete"} onClick={() => remove(true)}>
            {busy === "delete" ? "Closing" : "Close form"}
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
            <button type="button" className={`${kitBtn.ghost} w-11 px-0 lg:w-9`} aria-label={`More for ${title}`} disabled={busy !== null}>
              <MoreHorizontal aria-hidden />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-48">
            <DropdownMenuItem asChild className="min-h-11 lg:min-h-9">
              <Link href={`/admin/forms/${id}/edit`}>Edit</Link>
            </DropdownMenuItem>
            <DropdownMenuItem className="min-h-11 lg:min-h-9" onSelect={() => toggle()}>{isOpen ? "Close form" : "Open form"}</DropdownMenuItem>
            <DropdownMenuItem className="min-h-11 lg:min-h-9" onSelect={() => void copy()}>Make a copy</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" className="min-h-11 lg:min-h-9" onSelect={() => (responses > 0 ? setConfirm(true) : void remove(false))}>Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        {dialog}
        <SaveError message={open.error ? `Not changed. ${open.error}` : error} />
      </>
    );
  }

  return (
    <>
      <Link href={`/admin/forms/${id}/edit`} className={btn}>
        Edit
      </Link>
      <button type="button" className={btn} disabled={busy !== null} aria-busy={open.busy || undefined} onClick={toggle}>
        {isOpen ? "Close form" : "Open form"}
      </button>
      <button type="button" className={btn} disabled={busy !== null} onClick={copy}>
        {busy === "copy" ? "Copying…" : "Make a copy"}
      </button>
      <button
        type="button"
        className="inline-flex min-h-11 items-center rounded-md border-2 border-destructive bg-card px-4 text-sm font-bold text-destructive hover:bg-status-alert-bg disabled:opacity-50"
        disabled={busy !== null}
        onClick={() => (responses > 0 ? setConfirm(true) : remove(false))}
      >
        {busy === "delete" && !confirm ? "Deleting…" : "Delete"}
      </button>

      <Dialog open={confirm} onOpenChange={setConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>This form has answers</DialogTitle>
            <DialogDescription>
              {`"${title}" has answers, so it will not be deleted. It will be closed instead: no new answers, and every old answer stays here.`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" className="min-h-11" onClick={() => setConfirm(false)}>
              Cancel
            </Button>
            <Button variant="destructive" className="min-h-11" disabled={busy === "delete"} onClick={() => remove(true)}>
              {busy === "delete" ? "Closing…" : "Close form"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <SaveError message={open.error ? `Not changed. ${open.error}` : error} className="basis-full" />
    </>
  );
}
