"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { SendLinkButton } from "@/app/(dashboard)/admin/students/[id]/send-link-button";
import { sendLoginLink } from "@/app/(dashboard)/admin/cohorts/actions";
import { btn } from "@/app/(dashboard)/admin/_v2/kit";
import { CopySheet, tryCopy } from "@/app/(dashboard)/admin/_v2/copy-sheet";
import { MoreMenu } from "@/app/(dashboard)/admin/_v2/more-menu";
import { resetCredentialAction } from "@/app/(dashboard)/admin/students/bulk-import";
import { loginDetailsText } from "@/app/(dashboard)/admin/students/login-text";
import { openAddPeople } from "./add-people-panel";
import { cn } from "@/lib/utils";

/**
 * One student's actions (owner, 23 Dec 2026): Message is the one button, the
 * rarer jobs sit under three dots, as in the app. Each answers in words.
 * View Admins only get the links (the target pages enforce write rights).
 */
export function StudentActionRail({ id, email, name, canWrite, className }: { id: string; email: string; name?: string; canWrite: boolean; className?: string }) {
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);
  const [show, setShow] = React.useState<string | null>(null);
  const sendLink = async () => {
    setBusy(true);
    const r = await sendLoginLink(email).catch(() => ({ error: "Could not reach the server. Try again." }));
    setBusy(false);
    if (r.error) return void toast.error(r.error);
    toast.success("Login link sent. Older links stop working.");
    router.refresh();
  };
  const copyLogin = async () => {
    setBusy(true);
    const r = await resetCredentialAction(email).catch(() => null);
    setBusy(false);
    if (!r?.setupUrl) return void toast.error(r?.error ?? "No login link was made. Check your internet, then try again.");
    const text = loginDetailsText(name ?? "", email, r.setupUrl, window.location.origin);
    if (await tryCopy(text)) toast.success("Login details copied. Paste them into WhatsApp.");
    else setShow(text);
  };
  return (
    <div role="group" aria-label="Actions for this student" className={cn("flex items-center gap-2", className)}>
      <Link href={`/admin/emails?folder=notify&to=${encodeURIComponent(email)}`} className={cn(btn.primary, "flex-1 sm:flex-none")}>
        <Bell aria-hidden /> Message
      </Link>
      <MoreMenu
        label="More for this student"
        disabled={busy}
        items={[
          canWrite && !!email && { label: "Send login link", meta: "A new link replaces older ones", onSelect: sendLink },
          canWrite && !!email && { label: "Copy login details", meta: "To paste into WhatsApp", onSelect: copyLogin },
          { label: "Give a certificate", onSelect: () => router.push(`/admin/credentials?student=${id}`) },
          canWrite && { label: "Add to another batch", onSelect: () => openAddPeople(undefined, email) },
        ]}
      />
      <CopySheet text={show} title="Login details" onClose={() => setShow(null)} />
    </div>
  );
}

/** The next-step button when it needs the client (send link / add to cohort). */
export function NextStepAction({ action, email }: { action: "login-link" | "add-cohort"; email: string }) {
  if (action === "login-link") return <SendLinkButton email={email} variant="default" className="pointer-coarse:min-h-11" />;
  return (
    <Button type="button" size="sm" className="pointer-coarse:min-h-11" onClick={() => openAddPeople(undefined, email)}>
      <Users aria-hidden /> Add to batch
    </Button>
  );
}
