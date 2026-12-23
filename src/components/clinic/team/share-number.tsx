"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { Choices } from "@/components/ds/parts";
import type { Res } from "@/components/clinic/result";
import type { ClinicTeamPage } from "@/lib/app-api/contract";
import { useOnce } from "./use-team";

export const SHARE_QUESTION = "Show my number to my team?";

/** The one question about my number: Yes or No, changeable any time. My team and Settings both use it. */
export function ShareNumber({ share, hasNumber, save, onSaved }: { share: boolean | null; hasNumber: boolean; save: (share: boolean) => Promise<Res<ClinicTeamPage>>; onSaved?: (page: ClinicTeamPage) => void }) {
  const router = useRouter();
  const { busy, error, run } = useOnce();
  const [value, setValue] = React.useState(share);
  const choose = (id: "yes" | "no") => {
    if (busy) return;
    // The choice shows at once; it goes back if the server did not save it.
    const before = value;
    setValue(id === "yes");
    void run(
      () => save(id === "yes"),
      (page) => {
        setValue(page.share);
        onSaved?.(page);
        router.refresh();
      },
    ).then((ok) => {
      if (!ok) setValue(before);
    });
  };
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <p className="type-body font-semibold">{SHARE_QUESTION}</p>
      <Choices<"yes" | "no" | null>
        label={SHARE_QUESTION}
        options={[
          { id: "yes", label: "Yes" },
          { id: "no", label: "No" },
        ]}
        value={value === null ? null : value ? "yes" : "no"}
        onChange={(id) => id && choose(id)}
      />
      {value && !hasNumber ? <p className="type-small text-muted-foreground">We do not have your number yet, so your team cannot see one.</p> : null}
      {error ? (
        <p role="alert" className="type-small text-status-alert-fg">
          {error}
        </p>
      ) : null}
    </div>
  );
}
