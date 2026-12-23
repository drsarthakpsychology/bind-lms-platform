"use client";

import * as React from "react";
import type { FormField } from "@/lib/forms/fields";
import { KitForm } from "@/components/forms/kit-form";
import { SentScreen } from "@/components/forms/kit";
import { submitLinkForm } from "./actions";

/**
 * The public form: the shared form kit, then the server checks everything
 * again. Answers are kept in this browser for a day, or until they are sent;
 * phone and ID numbers never are.
 */
export function PublicForm({ slug, fields }: { slug: string; fields: FormField[] }) {
  const [state, setState] = React.useState<"open" | "done" | "closed">("open");

  if (state === "done") return <SentScreen title="Thank you. Your answer is saved.">You can close this page now.</SentScreen>;
  if (state === "closed") {
    return (
      <div role="status" className="py-8 text-center">
        <p className="text-2xl font-bold">This form is closed.</p>
        <p className="mt-2 text-muted-foreground">It is not taking answers any more.</p>
      </div>
    );
  }

  return (
    <KitForm
      fields={fields}
      draftKey={`form:${slug}`}
      onSend={async (answers, form) => {
        const data = new FormData();
        for (const [k, v] of Object.entries(answers)) for (const one of Array.isArray(v) ? v : [v]) data.append(k, one);
        data.append("_hp", String(new FormData(form).get("_hp") ?? ""));
        const res = await submitLinkForm(slug, data);
        if (res.ok) setState("done");
        else if (res.closed) setState("closed");
        return res;
      }}
    >
      {/* Honeypot: hidden from people, bots fill it. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0">
        <label>
          Leave this empty
          <input type="text" name="_hp" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
    </KitForm>
  );
}
