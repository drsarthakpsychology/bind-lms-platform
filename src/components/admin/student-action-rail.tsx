"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MessageSquare, Phone, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { SendLinkButton } from "@/app/(dashboard)/admin/students/[id]/send-link-button";
import { sendLoginLink } from "@/app/(dashboard)/admin/cohorts/actions";
import { AskSendLogin } from "@/app/(dashboard)/admin/students/ask-send-login";
import { telOf } from "@/components/admin/phone-links";
import { btn } from "@/app/(dashboard)/admin/_v2/kit";
import { MoreMenu } from "@/app/(dashboard)/admin/_v2/more-menu";
import { copyLoginDetails } from "@/app/(dashboard)/admin/students/copy-login";
import { openAddPeople } from "./add-people-panel";
import { cn } from "@/lib/utils";

/**
 * One student's actions (owner, 2 Jan 2027): Call and Message side by side, as
 * on a profile page. WhatsApp and the rarer jobs sit under three dots, as in the app. Each answers in words.
 * View Admins only get the links (the target pages enforce write rights).
 */
export function StudentActionRail({ id, email, name, mobile = null, canWrite, className }: { id: string; email: string; /** Without a number there is no Call and no WhatsApp. */ mobile?: string | null; name?: string; canWrite: boolean; className?: string }) {
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);
  const [asking, setAsking] = React.useState(false);
  const to = telOf(mobile);
  const sendLink = async () => {
    setAsking(false);
    setBusy(true);
    const r = await sendLoginLink(email).catch(() => ({ error: "Could not reach the server. Try again." }));
    setBusy(false);
    if (r.error) return void toast.error(r.error);
    toast.success("Login link sent. Older links stop working.");
    router.refresh();
  };
  const copyLogin = async () => {
    setBusy(true);
    await copyLoginDetails(name ?? "", email).catch(() => false);
    setBusy(false);
  };
  return (
    <div role="group" aria-label="Actions for this student" className={cn("flex items-center gap-2", className)}>
      {to ? (
        <a href={to.tel} className={cn(btn.primary, "flex-1 sm:min-w-36 sm:flex-none")} aria-label={`Call ${name || "the student"}, ${to.words}`}>
          <Phone aria-hidden /> Call
        </a>
      ) : null}
      <Link href={`/admin/emails?folder=notify&to=${encodeURIComponent(email)}`} className={cn(to ? btn.quiet : btn.primary, "flex-1 sm:min-w-36 sm:flex-none")}>
        <MessageSquare aria-hidden /> Message
      </Link>
      <MoreMenu
        label="More for this student"
        disabled={busy}
        items={[
          !!to && { label: "WhatsApp", onSelect: () => void window.open(to.wa, "_blank", "noopener,noreferrer") },
          canWrite && !!email && { label: "Send login link", meta: "Asks first", onSelect: () => setAsking(true) },
          canWrite && !!email && { label: "Copy login details", meta: "To paste into WhatsApp", onSelect: copyLogin },
          { label: "Give a certificate", onSelect: () => router.push(`/admin/credentials?student=${id}`) },
          canWrite && { label: "Add to another batch", onSelect: () => openAddPeople(undefined, email) },
        ]}
      />
      <AskSendLogin open={asking} name={name ?? ""} email={email} onSend={() => void sendLink()} onClose={() => setAsking(false)} />
    </div>
  );
}

/** The next-step button when it needs the client (send link / add to cohort). */
export function NextStepAction({ action, email }: { action: "login-link" | "add-cohort"; email: string }) {
  if (action === "login-link") return <SendLinkButton email={email} className="pointer-coarse:min-h-11" />;
  return (
    <Button type="button" size="sm" variant="outline" className="pointer-coarse:min-h-11" onClick={() => openAddPeople(undefined, email)}>
      <Users aria-hidden /> Add to batch
    </Button>
  );
}
