"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SaveError, SavedMark, useSaveState } from "@/components/ds/save";
import { sendLoginLink } from "../../cohorts/actions";

/**
 * Email this student a fresh login link (older links stop working). "Sent"
 * shows as soon as the email is out; the page catches up behind it. A second
 * tap while it sends does nothing; a failure is said beside the button.
 */
export function SendLinkButton({ email, className, variant = "outline" }: { email: string; className?: string; variant?: "outline" | "default" }) {
  const router = useRouter();
  const save = useSaveState();
  async function send() {
    if (save.pending) return;
    if (await save.run(() => sendLoginLink(email))) router.refresh();
  }
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <Button size="sm" variant={variant} className={className} aria-busy={save.pending || undefined} onClick={send}>
        {save.status === "slow" ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <KeyRound className="size-4" aria-hidden />}
        Send login link
      </Button>
      {save.status === "saved" ? <SavedMark>Sent</SavedMark> : null}
      <SaveError message={save.error} />
    </span>
  );
}
