"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { addEmail, type AddEmailResult } from "../actions";

/** For somebody who gave only a phone number. With the email they are a person like any other. */
export function AddEmail({ email, v2 = false }: { email: string; v2?: boolean }) {
  const router = useRouter();
  const [value, setValue] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [fault, setFault] = React.useState<AddEmailResult | null>(null);
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFault(null);
    const r: AddEmailResult = await addEmail(email, value).catch(() => ({ error: "Could not reach the server. Try again." }));
    if (r.key) return router.replace(`/admin/people/${r.key}`);
    setBusy(false);
    setFault(r);
  };
  return (
    <form onSubmit={save} noValidate className={cn("flex min-w-0 flex-col gap-2", v2 ? "mb-4 border-b border-[var(--ds-hairline)] pb-4" : "rounded-2xl border-2 border-foreground bg-card p-5")}>
      <label htmlFor="add-email" className={v2 ? "type-small font-semibold" : "text-eyebrow text-muted-foreground"}>Add email</label>
      <Input id="add-email" type="email" autoComplete="off" value={value} onChange={(e) => setValue(e.target.value)} aria-invalid={fault ? true : undefined} aria-describedby={fault ? "add-email-fault" : undefined} />
      {fault ? (
        <p id="add-email-fault" role="alert" className="type-small font-semibold">
          {fault.error}{" "}
          {fault.openKey ? <Link href={`/admin/people/${fault.openKey}`} className="underline underline-offset-4">Open that person</Link> : null}
        </p>
      ) : null}
      <Button type="submit" className="w-full" disabled={busy || !value.trim()}>
        {busy ? <Loader2 className="animate-spin" aria-hidden /> : null} Save email
      </Button>
    </form>
  );
}
