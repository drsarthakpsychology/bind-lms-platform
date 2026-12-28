"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Loader2, Lock, MoreHorizontal, Trash2, Unlock, UserX } from "lucide-react";
import { deleteStudent, resetStudentPassword, setAccountStatus } from "./actions";
import { EndSheet } from "@/components/admin/end-sheet";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MobileBottomSheet } from "@/components/mobile/mobile-bottom-sheet";
import { SaveError } from "@/components/ds/save";
import { useOptimisticSave } from "@/components/admin/optimistic";

type Mode = "menu" | "delete" | "block" | "password";

/**
 * Per-student actions in the admin list. One ⋯ trigger reveals a contextual
 * action sheet (mobile bottom sheet) with Reset, Block/Unblock, and Delete.
 * Block attaches a short internal note (never shown to the student) and is the
 * unconditional every-request override: the account is cut off on its very
 * next request, even mid-session.
 */
export function StudentActions({
  userId,
  isTest,
  status,
  name = "this person",
  confirmWord = "",
  removed = false,
}: {
  userId: string;
  isTest: boolean;
  status: "active" | "blocked";
  name?: string;
  /** The word the server asks for to delete (their name, or email). */
  confirmWord?: string;
  /** Removed from VIBHA (can be restored). */
  removed?: boolean;
}) {
  const [removeOpen, setRemoveOpen] = useState(false);
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<Mode>("menu");
  const [blockReason, setBlockReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  /** The new test password, on screen until the sheet closes. */
  const [newPassword, setNewPassword] = useState<string | null>(null);
  // Block and unblock answer on the tap: the sheet closes, the menu shows the new state; a failure comes back as a line beside the button.
  const lock = useOptimisticSave(status);

  function close() {
    setOpen(false);
    setMode("menu");
    setBlockReason("");
    setError(null);
    setNewPassword(null);
  }

  function handleReset() {
    setError(null);
    startTransition(async () => {
      const result = await resetStudentPassword(userId).catch(() => ({ error: "Could not reset the password.", password: undefined }));
      if (result.error || !result.password) return setError(result.error ?? "Could not reset the password.");
      setNewPassword(result.password);
      setMode("password");
    });
  }

  function handleBlock() {
    const reason = blockReason;
    close();
    lock.commit("blocked", () => setAccountStatus(userId, "blocked", reason));
  }

  function handleUnblock() {
    close();
    lock.commit("active", () => setAccountStatus(userId, "active"));
  }

  function handleDelete() {
    setError(null);
    startTransition(async () => {
      try {
        const result = await deleteStudent(userId);
        close();
        if (result.error) setError(result.error);
        else router.refresh();
      } catch (err) {
        close();
        setError(err instanceof Error ? err.message : "Could not delete the account.");
      }
    });
  }

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label="Student actions"
        aria-busy={lock.busy || undefined}
        onClick={() => setOpen(true)}
      >
        <MoreHorizontal className="size-4" aria-hidden />
      </Button>
      <SaveError message={lock.error} />

      <MobileBottomSheet
        open={open}
        onOpenChange={(next) => !next && close()}
        title={
          mode === "delete" ? "Delete this test account?" : mode === "block" ? "Pause sign in" : mode === "password" ? "New test password" : "Student actions"
        }
        description={
          mode === "delete"
            ? "Test accounts only. This permanently deletes the account and everything in it. It cannot be undone."
            : mode === "block"
              ? "The account is cut off immediately, even if they're logged in right now. The note is for you only; the student just sees \"your access is paused\"."
              : mode === "password"
                ? "Copy it now. It is not shown again."
                : undefined
        }
        footer={
          mode === "delete" ? (
            <div className="flex flex-col gap-2">
              <Button type="button" variant="destructive" onClick={handleDelete} disabled={isPending} className="w-full">
                {isPending && <Loader2 className="size-4 animate-spin" aria-hidden />}
                Delete test account
              </Button>
              <Button type="button" variant="outline" onClick={() => setMode("menu")} className="w-full">
                Cancel
              </Button>
            </div>
          ) : mode === "block" ? (
            <div className="flex flex-col gap-2">
              <Button type="button" onClick={handleBlock} disabled={isPending || lock.busy} className="w-full">
                {isPending && <Loader2 className="size-4 animate-spin" aria-hidden />}
                Pause sign in
              </Button>
              <Button type="button" variant="outline" onClick={() => setMode("menu")} className="w-full">
                Cancel
              </Button>
            </div>
          ) : undefined
        }
      >
        {error && (
          <p role="alert" className="mb-2 text-sm text-status-alert-fg">
            {error}
          </p>
        )}

        {mode === "password" ? (
          <p data-testid="new-test-password" className="select-all break-all rounded-md border border-border bg-background p-3 text-small font-medium">
            {newPassword}
          </p>
        ) : mode === "block" ? (
          <div className="space-y-1.5">
            <label htmlFor="block-reason" className="text-small font-medium">
              Why? (internal only)
            </label>
            <Input
              id="block-reason"
              value={blockReason}
              onChange={(e) => setBlockReason(e.target.value)}
              placeholder="e.g. fee not paid"
            />
          </div>
        ) : mode === "menu" ? (
          <div className="flex flex-col gap-1">
            {isTest ? (
              <button
                type="button"
                onClick={handleReset}
                disabled={isPending}
                className="flex min-h-11 w-full items-center gap-3 rounded-md px-3 py-2 text-left text-small font-medium transition-colors hover:bg-accent disabled:opacity-50"
              >
                <KeyRound className="size-4 text-muted-foreground" aria-hidden />
                Reset test password
              </button>
            ) : null}
            {lock.shown === "blocked" ? (
              <button
                type="button"
                onClick={handleUnblock}
                disabled={isPending || lock.busy}
                className="flex min-h-11 w-full items-center gap-3 rounded-md px-3 py-2 text-left text-small font-medium transition-colors hover:bg-accent disabled:opacity-50"
              >
                <Unlock className="size-4 text-muted-foreground" aria-hidden />
                Resume sign in
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setMode("block")}
                className="flex min-h-11 w-full items-center gap-3 rounded-md px-3 py-2 text-left text-small font-medium text-status-alert-fg transition-colors hover:bg-accent"
              >
                <Lock className="size-4" aria-hidden />
                Pause sign in
              </button>
            )}
            <button
              type="button"
              data-testid="student-remove"
              onClick={() => {
                close();
                setRemoveOpen(true);
              }}
              className="flex min-h-11 w-full items-center gap-3 rounded-md px-3 py-2 text-left text-small font-medium text-status-alert-fg transition-colors hover:bg-accent"
            >
              <UserX className="size-4" aria-hidden />
              {removed ? "Reopen or delete" : "End student"}
            </button>
            {isTest ? (
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setMode("delete");
                }}
                className="flex min-h-11 w-full items-center gap-3 rounded-md px-3 py-2 text-left text-small font-medium text-status-alert-fg transition-colors hover:bg-accent"
              >
                <Trash2 className="size-4" aria-hidden />
                Delete test account
              </button>
            ) : null}
          </div>
        ) : null}
      </MobileBottomSheet>
      <EndSheet target={{ kind: "student", id: userId, name, confirmWord, ended: Boolean(removed) }} open={removeOpen} onOpenChange={setRemoveOpen} />
    </>
  );
}
