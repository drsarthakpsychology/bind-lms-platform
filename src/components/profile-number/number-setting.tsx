"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { saveMobileNumber } from "@/app/(dashboard)/dashboard/actions";
import { SaveError, useSaveState } from "@/components/ds/save";
import { fieldClass, labelClass, quietButton } from "@/components/ds/parts";
import { validNumber } from "@/lib/profile-number/rules";

/** Settings: my own number, to correct it. Who sees it stands below; it is not a choice. */
export function NumberSetting({ number, opd }: { number: string | null; opd: boolean }) {
  const router = useRouter();
  const [value, setValue] = React.useState(number ?? "");
  const save = useSaveState();
  const same = validNumber(value) !== null && validNumber(value) === number;
  return (
    <form
      noValidate
      className="flex min-w-0 flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        void save.run(() => saveMobileNumber(value)).then((ok) => ok && router.refresh());
      }}
    >
      <label htmlFor="my-number" className={labelClass}>
        My mobile number
      </label>
      <div className="flex min-w-0 gap-2">
        <input id="my-number" type="tel" inputMode="tel" autoComplete="tel" value={value} onChange={(e) => setValue(e.target.value)} className={fieldClass} />
        <button type="submit" disabled={save.pending || same || !value.trim()} className={quietButton}>
          {save.pending ? "Saving" : save.status === "saved" ? "Saved" : "Save"}
        </button>
      </div>
      <SaveError message={save.status === "error" ? save.error : null} />
      <p className="type-small text-muted-foreground">{opd ? "Your OPD team, your team lead and the VIBHA team can see it. Nobody else." : "Only the VIBHA team can see it."}</p>
    </form>
  );
}
