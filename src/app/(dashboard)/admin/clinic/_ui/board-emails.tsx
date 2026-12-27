"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { dayShort } from "@/components/clinic/format";
import type { ClinicOpdEmailReminders, ClinicOpdEmailRemindersBody } from "@/lib/app-api/contract";
import { Fold } from "@/components/ds/parts";
import { cn } from "@/lib/utils";
import { Block, Field, Notice, btn, control } from "../../_v2/kit";
import { failText, type EmailActions } from "./board-actions";
import { whenText } from "./board-logic";
import { useCalm } from "./use-calm";

/**
 * "Check your OPD schedule" emails for one cohort: on or off (saves on the
 * tap, with Undo), every few days at a time from 6 am to 10 pm India time, who
 * gets them, the subject and words with {first_name} and {link}, a live
 * preview, and "Send me a test" (it saves first, then sends to you only).
 * Also the "your OPD days changed" email switch, and more test choices
 * (either email, filled with one student's days, to me or a test account).
 */

export const EMAIL_FIELDS = ["first_name", "link"] as const;

/** The words as a student named Asha would see them (the server fills the real name and link). */
export function previewText(text: string, link: string): string {
  return text.replace(/\{\s*([a-zA-Z_]+)\s*\}/g, (_w, k: string) => (k.toLowerCase() === "first_name" ? "Asha" : k.toLowerCase() === "link" ? link : "")).replace(/\s*[\u2013\u2014]\s*/g, ", ");
}

/** Fields written in the text that the email cannot fill. */
export function badFields(text: string): string[] {
  return [...new Set([...text.matchAll(/\{\s*([a-zA-Z_]+)\s*\}/g)].map((m) => m[1]!.toLowerCase()).filter((k) => !(EMAIL_FIELDS as readonly string[]).includes(k)))];
}

/** The toast after switching emails on: when the first one really goes, from the server's rule. */
export function onLine(nextSendAt: string | null): string {
  return nextSendAt ? `Reminder emails on. The first goes ${whenText(nextSendAt, "")} India time.` : "Reminder emails on.";
}

const AUDIENCE: { id: ClinicOpdEmailReminders["audience"]; label: string }[] = [
  { id: "active", label: "Students still doing OPD" },
  { id: "papers", label: "Only students with papers late or sent back" },
  { id: "all", label: "Every student in the batch" },
];

type Person = { userId: string; name: string | null; roll: string | null };

export function BoardEmails({ data, write, actions: given, link, students = [] }: { data: ClinicOpdEmailReminders; write: boolean; actions: EmailActions; link: string; students?: readonly Person[] }) {
  const router = useRouter();
  const actions = useCalm(given);
  const [on, setOn] = React.useState(data.enabled);
  const [changeOn, setChangeOn] = React.useState(Boolean(data.changeEmails));
  const [testKind, setTestKind] = React.useState<"schedule" | "change">("schedule");
  const [testAs, setTestAs] = React.useState("");
  const [testTo, setTestTo] = React.useState<"me" | "student">("me");
  const [every, setEvery] = React.useState(String(data.everyDays));
  const [time, setTime] = React.useState(data.sendTime);
  const [audience, setAudience] = React.useState(data.audience);
  const [subject, setSubject] = React.useState(data.subject);
  const [body, setBody] = React.useState(data.body);
  const [busy, setBusy] = React.useState<"switch" | "save" | "test" | "change" | null>(null);
  const [err, setErr] = React.useState<string | null>(null);
  const bodyRef = React.useRef<HTMLTextAreaElement>(null);

  async function toggle(next: boolean, undo = false) {
    setOn(next);
    setBusy("switch");
    const r = await actions.save({ cohortId: data.cohortId, enabled: next });
    setBusy(null);
    if (!r.ok) {
      setOn(!next);
      return void toast.error(failText(r));
    }
    if (undo) toast(next ? "Reminder emails are on again." : "Reminder emails are off again.");
    else toast.success(next ? onLine(r.data.nextSendAt ?? null) : "Reminder emails off.", { duration: 8000, action: { label: "Undo", onClick: () => void toggle(!next, true) } });
    router.refresh();
  }

  async function toggleChange(next: boolean, undo = false) {
    setChangeOn(next);
    setBusy("change");
    const r = await actions.save({ cohortId: data.cohortId, changeEmails: next });
    setBusy(null);
    if (!r.ok) {
      setChangeOn(!next);
      return void toast.error(failText(r));
    }
    if (undo) toast(next ? "Changed days emails are on again." : "Changed days emails are off again.");
    else toast.success(next ? "Changed days emails on. Students get one when a day is added or taken away for today or the next 2 days." : "Changed days emails off.", { duration: 8000, action: { label: "Undo", onClick: () => void toggleChange(!next, true) } });
    router.refresh();
  }

  async function sendTest() {
    const b = check();
    if (!b) return;
    if (testTo === "student" && !testAs) return setErr("Pick the test student to send it to.");
    setBusy("test");
    const r = await actions.save({ ...b, test: true, testKind, ...(testAs ? { testAs } : {}), testTo });
    setBusy(null);
    if (!r.ok) return setErr(failText(r));
    if (r.data.test?.sent) toast.success(testTo === "student" ? "Saved. The test email is on its way to that student." : "Saved. A test email is on its way to you.");
    else toast.error(`Saved, but the test was not sent: ${r.data.test?.reason ?? "try again in a minute."}`);
    router.refresh();
  }

  function check(): ClinicOpdEmailRemindersBody | null {
    const n = Number(every);
    if (!Number.isInteger(n) || n < 1 || n > 14) return setErr("Every how many days: write a whole number from 1 to 14."), null;
    if (time < "06:00" || time > "22:00") return setErr("Choose a send time from 6 am to 10 pm."), null;
    if (!subject.trim()) return setErr("Write a subject."), null;
    if (!body.trim()) return setErr("Write the email."), null;
    const bad = badFields(`${subject} ${body}`);
    if (bad.length) return setErr(`Only {first_name} and {link} can be used. Remove {${bad[0]}}.`), null;
    setErr(null);
    return { cohortId: data.cohortId, everyDays: n, sendTime: time, audience, subject: subject.trim(), body: body.trim() };
  }

  async function save(test: boolean) {
    const b = check();
    if (!b) return;
    setBusy(test ? "test" : "save");
    const r = await actions.save({ ...b, ...(test ? { test: true } : {}) });
    setBusy(null);
    if (!r.ok) return setErr(failText(r));
    if (test) {
      if (r.data.test?.sent) toast.success("Saved. A test email is on its way to you.");
      else toast.error(`Saved, but the test was not sent: ${r.data.test?.reason ?? "try again in a minute."}`);
    } else toast.success("Saved.");
    router.refresh();
  }

  function insert(field: string) {
    const el = bodyRef.current;
    const tag = `{${field}}`;
    if (!el) return setBody((b) => `${b}${tag}`);
    const a = el.selectionStart ?? body.length;
    const z = el.selectionEnd ?? body.length;
    const next = body.slice(0, a) + tag + body.slice(z);
    setBody(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(a + tag.length, a + tag.length);
    });
  }

  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-section)]">
      {!write ? <Notice>You can see these settings. Only the Super Admin, or staff given the settings permission, can change them.</Notice> : null}
      <Block title="Reminder emails">
        <label className="flex min-h-12 min-w-0 items-center justify-between gap-4 border-y border-[var(--ds-hairline)] py-2">
          <span className="min-w-0">
            <span className="block type-small font-semibold">Send reminder emails</span>
            <span className="block type-caption text-muted-foreground">
              {on ? `On. ${data.lastRunOn ? `Last sent ${dayShort(data.lastRunOn)}. ` : ""}${data.nextSendAt ? `Next: ${whenText(data.nextSendAt, "")} India time.` : ""}` : "Off. Nothing is sent."}
            </span>
          </span>
          <input type="checkbox" role="switch" checked={on} disabled={!write || busy !== null} onChange={(e) => void toggle(e.target.checked)} className="size-5 shrink-0 accent-[var(--link)]" />
        </label>
        <label className="flex min-h-12 min-w-0 items-center justify-between gap-4 border-b border-[var(--ds-hairline)] py-2">
          <span className="min-w-0">
            <span className="block type-small font-semibold">Email when OPD days change at short notice</span>
            <span className="block type-caption text-muted-foreground">
              {data.changeEmailsReady === false
                ? "Starts once the OPD pairs and emails database update is run."
                : changeOn
                  ? "On. A student gets one when a day is added or taken away for today or the next 2 days."
                  : "Off. Changes show in the app only."}
            </span>
          </span>
          <input
            type="checkbox"
            role="switch"
            aria-label="Email when OPD days change at short notice"
            checked={changeOn}
            disabled={!write || busy !== null || (data.changeEmailsReady === false && !changeOn)}
            onChange={(e) => void toggleChange(e.target.checked)}
            className="size-5 shrink-0 accent-[var(--link)]"
          />
        </label>
      </Block>

      <form
        noValidate
        className="flex min-w-0 flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          void save(false);
        }}
      >
        <div className="grid min-w-0 gap-4 sm:grid-cols-3">
          <Field label="Every how many days">
            <input type="number" min={1} max={14} inputMode="numeric" value={every} disabled={!write} onChange={(e) => setEvery(e.target.value)} className={cn(control, "w-28")} />
          </Field>
          <Field label="Send at" hint="India time, 6 am to 10 pm.">
            <input type="time" min="06:00" max="22:00" value={time} disabled={!write} onChange={(e) => setTime(e.target.value)} className={cn(control, "w-36")} />
          </Field>
          <Field label="Send to">
            <select value={audience} disabled={!write} onChange={(e) => setAudience(e.target.value as ClinicOpdEmailReminders["audience"])} className={control}>
              {AUDIENCE.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="Subject">
          <input type="text" maxLength={150} value={subject} disabled={!write} onChange={(e) => setSubject(e.target.value)} className={control} />
        </Field>
        <div className="flex min-w-0 flex-col gap-1.5">
          <label htmlFor="opd-email-body" className="type-small font-semibold">
            Email
          </label>
          <textarea id="opd-email-body" ref={bodyRef} rows={5} maxLength={3000} value={body} disabled={!write} onChange={(e) => setBody(e.target.value)} className={cn(control, "h-auto py-2 type-body")} />
          {write ? (
            <span className="flex flex-wrap items-center gap-2 type-caption text-muted-foreground">
              Add:
              <button type="button" className={btn.ghost} onClick={() => insert("first_name")}>
                First name
              </button>
              <button type="button" className={btn.ghost} onClick={() => insert("link")}>
                Link to OPD
              </button>
            </span>
          ) : null}
          <span className="type-caption text-muted-foreground">Each email also lists the student&apos;s next OPD days. Students with papers late or sent back also get one line saying how many.</span>
        </div>

        <section aria-label="Preview" className="flex min-w-0 flex-col gap-1 rounded-[var(--ds-radius)] bg-[var(--ds-tint)] p-4">
          <p className="type-caption font-semibold text-muted-foreground">Preview</p>
          <p className="type-small font-semibold [overflow-wrap:anywhere]">{previewText(subject, link)}</p>
          <p className="whitespace-pre-line type-small [overflow-wrap:anywhere]">{previewText(body, link)}</p>
        </section>

        {err ? (
          <p role="alert" className="type-small text-status-alert-fg">
            {err}
          </p>
        ) : null}
        {write ? (
          <div className="flex flex-wrap gap-2">
            <button type="submit" className={btn.ink} disabled={busy !== null}>
              {busy === "save" ? "Saving" : "Save"}
            </button>
            <button type="button" className={btn.quiet} disabled={busy !== null} onClick={() => void save(true)}>
              {busy === "test" ? "Sending" : "Send me a test"}
            </button>
          </div>
        ) : null}
      </form>

      {write ? (
        <Fold title="More test choices">
          <div className="grid min-w-0 gap-4 py-3 sm:grid-cols-3">
            <Field label="Which email">
              <select value={testKind} onChange={(e) => setTestKind(e.target.value as "schedule" | "change")} className={control}>
                <option value="schedule">Schedule email</option>
                <option value="change">Changed days email</option>
              </select>
            </Field>
            <Field label="With the days of" hint="Leave empty to see it as yourself.">
              <select value={testAs} onChange={(e) => setTestAs(e.target.value)} className={control}>
                <option value="">Nobody, use my name</option>
                {students.map((s) => (
                  <option key={s.userId} value={s.userId}>
                    {[s.name ?? "Student", s.roll].filter(Boolean).join(", ")}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Send the test to" hint="A student only when it is a test account.">
              <select value={testTo} onChange={(e) => setTestTo(e.target.value as "me" | "student")} className={control}>
                <option value="me">Me</option>
                <option value="student">That student</option>
              </select>
            </Field>
          </div>
          <button type="button" className={btn.quiet} disabled={busy !== null} onClick={() => void sendTest()}>
            {busy === "test" ? "Sending" : "Send test"}
          </button>
        </Fold>
      ) : null}
    </div>
  );
}
