"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, Pencil } from "lucide-react";
import { MobileBottomSheet } from "@/components/mobile/mobile-bottom-sheet";
import { Button } from "@/components/ui/button";
import { fieldClass, labelClass } from "@/components/ds";
import { LABELS, OCCUPATIONS, QUALIFICATIONS, STATES, type Details } from "@/lib/profile-details/fields";
import { mergeSeen, mergedWords } from "@/lib/ops/merge";
import type { DetailsChange } from "@/lib/profile-details/admin-edit";
import { editSignIn, editStudentDetails } from "./details-edit-actions";

type Errors = Partial<Record<keyof Details, string>>;

const changedAt = (iso: string) => new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

/** The last change line under "Their details", and for a Super Admin the one "Edit details" button. */
export function EditDetails({ userId, email, rollNumber, values, hasDetails, lastChange, canWrite }: { userId: string; email: string; rollNumber: string | null; values: Details; hasDetails: boolean; lastChange: DetailsChange | null; canWrite: boolean }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [d, setD] = React.useState<Details>(values);
  // As it stood when the box was opened: it goes along with the save.
  const [seen, setSeen] = React.useState<Details>(values);
  const [errors, setErrors] = React.useState<Errors>({});
  const [msg, setMsg] = React.useState<string | null>(null);
  const [note, setNote] = React.useState<string | null>(null);
  const [pending, start] = React.useTransition();

  const begin = () => {
    setD(values);
    setSeen(values);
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
      const r = await editStudentDetails(userId, d, seen).catch(() => ({ error: "That did not go through. Check your connection and try again.", errors: undefined, note: undefined, changed: undefined, now: undefined }));
      if (r.now) setSeen(r.now);
      if (r.changed && r.now) {
        const m = mergeSeen(seen, d, r.now);
        setD(m.value);
        setErrors({});
        setMsg(mergedWords(m.both.map((k) => LABELS[k])));
        return;
      }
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
            {msg ? (
              <p role="alert" className="text-sm font-semibold text-destructive">
                {msg}
              </p>
            ) : null}
            <Button type="submit" disabled={pending} className="min-h-12 w-full">
              {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null} Save
            </Button>
          </form>
          <div className="mt-6 flex min-w-0 flex-col gap-5 border-t border-border pt-5">
            <ChangeOne userId={userId} what="email" label="Sign-in email" value={email} help="They sign in with the new address from now on, so tell them. Their emails go there too." />
            <ChangeOne userId={userId} what="rollNumber" label="Roll number" value={rollNumber ?? ""} help="It changes on their page and in every list." />
          </div>
        </MobileBottomSheet>
      ) : null}
    </div>
  );
}

/** The sign-in email or the roll number: shown first, changed with its own Save because it matters more than the rest. */
function ChangeOne({ userId, what, label, value, help }: { userId: string; what: "email" | "rollNumber"; label: string; value: string; help: string }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [next, setNext] = React.useState(value);
  const [seen, setSeen] = React.useState(value);
  const [said, setSaid] = React.useState<{ bad: boolean; text: string } | null>(null);
  const [pending, start] = React.useTransition();
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    start(async () => {
      const r = await editSignIn(userId, { [what]: next }, seen).catch(() => ({ error: "That did not go through. Check your connection and try again.", note: undefined, is: undefined }));
      if (r.is !== undefined) {
        setSeen(r.is);
        setSaid({ bad: true, text: `Changed by someone else just now. It is ${r.is || "empty"}. What you typed is still here, not saved.` });
        return;
      }
      setSaid(r.error ? { bad: true, text: r.error } : { bad: false, text: r.note ?? "Saved." });
      if (r.error) return;
      setOpen(false);
      router.refresh();
    });
  };
  return (
    <div className="flex min-w-0 flex-col gap-2">
      {open ? (
        <form onSubmit={save} noValidate className="flex min-w-0 flex-col gap-2">
          <label htmlFor={`ci-${what}`} className={labelClass}>
            New {label.toLowerCase()}
          </label>
          <input id={`ci-${what}`} type={what === "email" ? "email" : "text"} value={next} onChange={(e) => setNext(e.target.value)} aria-describedby={`ci-h-${what}`} className={fieldClass} autoComplete="off" />
          <p id={`ci-h-${what}`} className="text-sm text-muted-foreground">
            {help}
          </p>
          <div className="flex gap-2">
            <Button type="submit" disabled={pending || !next.trim() || next.trim() === value} className="min-h-11">
              {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null} Change it
            </Button>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)} className="min-h-11">
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
          <p className="min-w-0 text-sm [overflow-wrap:anywhere]">
            <span className="text-muted-foreground">{label}</span>
            <br />
            <span className="font-semibold">{value || "Not set"}</span>
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setNext(value);
              setSeen(value);
              setSaid(null);
              setOpen(true);
            }}
            className="min-h-11"
          >
            Change<span className="sr-only"> {label.toLowerCase()}</span>
          </Button>
        </div>
      )}
      {said ? (
        <p role={said.bad ? "alert" : "status"} className={`text-sm font-semibold ${said.bad ? "text-destructive" : ""}`}>
          {said.text}
        </p>
      ) : null}
    </div>
  );
}
