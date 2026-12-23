"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, Pencil } from "lucide-react";
import { MobileBottomSheet } from "@/components/mobile/mobile-bottom-sheet";
import { Button } from "@/components/ui/button";
import { fieldClass, labelClass } from "@/components/ds";
import { LABELS, OCCUPATIONS, QUALIFICATIONS, STATES, type Details } from "@/lib/profile-details/fields";
import type { DetailsChange } from "@/lib/profile-details/admin-edit";
import { editStudentDetails } from "./details-edit-actions";

type Errors = Partial<Record<keyof Details, string>>;

const changedAt = (iso: string) => new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

/** The last change line under "Their details", and for a Super Admin the one "Edit details" button. */
export function EditDetails({ userId, email, values, hasDetails, lastChange, canWrite }: { userId: string; email: string; values: Details; hasDetails: boolean; lastChange: DetailsChange | null; canWrite: boolean }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [d, setD] = React.useState<Details>(values);
  const [errors, setErrors] = React.useState<Errors>({});
  const [msg, setMsg] = React.useState<string | null>(null);
  const [note, setNote] = React.useState<string | null>(null);
  const [pending, start] = React.useTransition();

  const begin = () => {
    setD(values);
    setErrors({});
    setMsg(null);
    setNote(null);
    setOpen(true);
  };
  const set = (k: keyof Details) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setD((x) => ({ ...x, [k]: e.target.value }));
    setErrors((x) => ({ ...x, [k]: undefined }));
  };
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    start(async () => {
      const r = await editStudentDetails(userId, d).catch(() => ({ error: "That did not go through. Check your connection and try again.", errors: undefined, note: undefined }));
      if (r.error) {
        setErrors(r.errors ?? {});
        setMsg(r.error);
        return;
      }
      setOpen(false);
      setNote(r.note ?? "Saved.");
      router.refresh();
    });
  };

  const errorLine = (k: keyof Details) =>
    errors[k] ? (
      <p id={`ed-e-${k}`} className="text-sm font-semibold text-destructive">
        {errors[k]}
      </p>
    ) : null;
  const field = (k: keyof Details, type = "text") => (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={`ed-${k}`} className={labelClass}>
        {LABELS[k]}
      </label>
      <input id={`ed-${k}`} type={type} value={d[k]} onChange={set(k)} aria-invalid={Boolean(errors[k])} aria-describedby={errors[k] ? `ed-e-${k}` : undefined} className={fieldClass} autoComplete="off" />
      {errorLine(k)}
    </div>
  );
  const choice = (k: keyof Details, options: readonly string[]) => (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={`ed-${k}`} className={labelClass}>
        {LABELS[k]}
      </label>
      <select id={`ed-${k}`} value={d[k]} onChange={set(k)} aria-invalid={Boolean(errors[k])} aria-describedby={errors[k] ? `ed-e-${k}` : undefined} className={fieldClass}>
        <option value="">Not set</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      {errorLine(k)}
    </div>
  );
  const group = (title: string, children: React.ReactNode) => (
    <fieldset className="flex min-w-0 flex-col gap-3">
      <legend className="mb-2 text-sm font-bold">{title}</legend>
      {children}
    </fieldset>
  );

  return (
    <div className="mt-3 flex min-w-0 flex-col items-start gap-2">
      {lastChange ? (
        <p className="text-sm text-muted-foreground [overflow-wrap:anywhere]">
          Last changed {changedAt(lastChange.at)} by {lastChange.by}
          {lastChange.fields.length ? `: ${lastChange.fields.join(", ")}` : ""}
        </p>
      ) : null}
      {canWrite ? (
        <Button type="button" variant="outline" onClick={begin} className="min-h-11" data-testid="edit-details">
          <Pencil className="size-4" aria-hidden /> Edit details
        </Button>
      ) : null}
      {note ? (
        <p role="status" className="text-sm font-semibold">
          {note}
        </p>
      ) : null}
      {canWrite ? (
        <MobileBottomSheet open={open} onOpenChange={setOpen} title="Edit details" description={hasDetails ? undefined : "They have not filled their form yet. You can save just the name and mobile, or fill everything."}>
          <form onSubmit={save} noValidate className="flex min-w-0 flex-col gap-5">
            {group("Name and mobile", <>{field("full_name")}{field("phone", "tel")}</>)}
            {group(
              "Where they live",
              <>
                {choice("state", STATES)}
                {d.state === "Outside India" ? field("country") : null}
                {field("city")}
              </>,
            )}
            {group("Study and work", <>{choice("qualification", QUALIFICATIONS)}{field("institution")}{choice("occupation", OCCUPATIONS)}</>)}
            <p className="text-sm text-muted-foreground [overflow-wrap:anywhere]">Sign-in email: {email}. It cannot be changed here.</p>
            {msg ? (
              <p role="alert" className="text-sm font-semibold text-destructive">
                {msg}
              </p>
            ) : null}
            <Button type="submit" disabled={pending} className="min-h-12 w-full">
              {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null} Save
            </Button>
          </form>
        </MobileBottomSheet>
      ) : null}
    </div>
  );
}
