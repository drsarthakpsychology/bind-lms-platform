"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { decideNumber } from "@/app/(dashboard)/admin/students/details-edit-actions";
import { quietButton } from "@/components/ds/parts";

/** Under a message with a reason why the team should not have the number: the two answers. */
export function NumberDecision({ doubtId, name }: { doubtId: string; name: string }) {
  const router = useRouter();
  const [pending, start] = React.useTransition();
  const decide = (keep: boolean) =>
    start(async () => {
      const r = await decideNumber(doubtId, keep).catch(() => ({ error: "Could not reach the server. Try again." }));
      if (r.error) toast.error(r.error);
      else toast.success(keep ? "It stays hidden from the team." : `${name} sees the page about it first, then the team sees it.`);
      router.refresh();
    });
  return (
    <section aria-label="Their number" className="flex min-w-0 flex-col gap-2 rounded-[var(--ds-radius)] bg-[var(--ds-tint)] p-3">
      <p className="type-small">The number is hidden from the team now. The team reads: Ask Kavya.</p>
      <div className="flex min-w-0 flex-wrap gap-2">
        <button type="button" className={quietButton} disabled={pending} onClick={() => decide(true)}>
          Keep hidden
        </button>
        <button type="button" className={quietButton} disabled={pending} onClick={() => decide(false)}>
          Show it, after talking with {name}
        </button>
      </div>
    </section>
  );
}
