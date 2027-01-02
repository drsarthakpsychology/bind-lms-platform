"use client";

import * as React from "react";
import { Check, Copy, KeyRound, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { sendLoginLink } from "../cohorts/actions";
import { AskSendLogin } from "./ask-send-login";
import { copyLoginDetails } from "./copy-login";

/**
 * Copy a student's login details (to paste into WhatsApp), or
 * email them a login link, which asks first. Super Admins only: the server actions check that
 * again, and on a preview site email only goes to the approved test address.
 * A new link replaces older ones; it never changes a password already set.
 */
export function LoginQuick({
  email,
  name,
  only,
  className,
}: {
  email: string;
  name: string;
  only?: "copy" | "send";
  className?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = React.useState<"copy" | "send" | null>(null);
  const [asking, setAsking] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  async function copy() {
    if (busy) return;
    setBusy("copy");
    const ok = await copyLoginDetails(name, email).catch(() => false);
    setBusy(null);
    if (!ok) return;
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  async function send() {
    if (busy) return;
    setAsking(false);
    setBusy("send");
    const res = await sendLoginLink(email).catch(() => ({ error: "The email didn't send." }));
    setBusy(null);
    if (res.error) toast.error(res.error);
    else {
      toast.success(`Login link emailed to ${email}.`);
      router.refresh();
    }
  }

  return (
    <div
      role="group"
      aria-label={`Login details for ${name}`}
      className={cn("flex items-center gap-1.5", className)}
    >
      {only === "send" ? null : (
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={copy}
          disabled={Boolean(busy)}
          title="Copy login details to paste into WhatsApp"
        >
          {busy === "copy" ? (
            <Loader2 className="size-4 animate-spin" aria-hidden />
          ) : copied ? (
            <Check className="size-4" aria-hidden />
          ) : (
            <Copy className="size-4" aria-hidden />
          )}
          {copied ? "Copied" : "Copy login"}
        </Button>
      )}
      {only === "copy" ? null : (
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => setAsking(true)}
          disabled={Boolean(busy)}
          title="Email a login link"
        >
          {busy === "send" ? (
            <Loader2 className="size-4 animate-spin" aria-hidden />
          ) : (
            <KeyRound className="size-4" aria-hidden />
          )}
          Email login
        </Button>
      )}
      <AskSendLogin open={asking} name={name} email={email} onSend={() => void send()} onClose={() => setAsking(false)} />
    </div>
  );
}
