"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Block, Empty, Field, More, RowItem, Rows, Status, btn, control } from "@/app/(dashboard)/admin/_v2/kit";
import { chipClass } from "@/components/ds/parts";
import { StudentLink } from "@/components/admin/student-link";
import type { Res } from "@/components/clinic/result";
import type { AdminCourseRequest, AdminCourseRequests, CourseLetter, CourseRequestDecideBody, CourseRequestDecideResult, CourseRequestDecision } from "@/lib/app-api/contract";
import { askedLine, FILL_BLANKS, hasBlank, KIND_TITLE, letterKind, standingLines, stateWords } from "@/lib/course-end/words";
import { cn } from "@/lib/utils";

/**
 * Letters, printed certificates and data copies students asked for, in one
 * section that can sit on any admin page (./admin-section.tsx loads it). Same
 * buttons as the Requests page: Approve acts at once with Undo, Decline asks
 * for the reason, a decided one has Take back.
 */

export type CourseRequestActions = {
  decide: (body: CourseRequestDecideBody) => Promise<Res<CourseRequestDecideResult>>;
  letter: (id: string) => Promise<Res<CourseLetter>>;
  keep: (id: string, body: string) => Promise<Res<CourseLetter>>;
};
type Run = (x: AdminCourseRequest, d: CourseRequestDecision, note?: string) => Promise<boolean>;

/** The section's name where it sits under other requests. */
export const SECTION_TITLE = "Letters, certificates, data";
const UNREACHABLE = "Could not reach the server.";
const TONE = { waiting: "warn", preparing: "info", ready: "ok", declined: "alert", withdrawn: "quiet" } as const;

export function CourseRequestList({ data, actions, title = SECTION_TITLE }: { data: AdminCourseRequests; actions: CourseRequestActions; title?: string }) {
  const router = useRouter();
  const [busy, setBusy] = React.useState<string | null>(null);

  const run: Run = async (x, decision, note) => {
    if (busy) return false;
    setBusy(x.id);
    const r = await actions.decide({ id: x.id, decision, ...(note ? { note } : {}) }).catch(() => ({ ok: false as const, error: UNREACHABLE }));
    setBusy(null);
    const who = x.name ?? "Student";
    if (!r.ok) {
      toast.error(r.error);
      router.refresh();
      return false;
    }
    if (decision === "take_back") toast.success(`${who}: ${r.data.message}`);
    else toast.success(`${who}: ${r.data.message}`, { duration: 10_000, action: { label: "Take it back", onClick: () => void run({ ...x, status: r.data.status, step: r.data.step }, "take_back") } });
    router.refresh();
    return true;
  };
  const row = (x: AdminCourseRequest) => <Item key={x.id} x={x} canWrite={data.canWrite} busy={busy === x.id} locked={busy !== null} run={run} actions={actions} />;

  return (
    <Block id="letters" title={title} count={data.waiting.length || undefined}>
      {data.waiting.length ? <Rows label="Waiting">{data.waiting.map(row)}</Rows> : <Empty>No letter, certificate or data requests waiting.</Empty>}
      {data.working.length ? (
        <>
          <h3 className="mt-2 type-small font-semibold">Being prepared</h3>
          <Rows label="Being prepared">{data.working.map(row)}</Rows>
        </>
      ) : null}
      {data.done.length ? (
        <More summary="Finished">
          <Rows label="Finished">{data.done.map(row)}</Rows>
        </More>
      ) : null}
    </Block>
  );
}

function Item({ x, canWrite, busy, locked, run, actions }: { x: AdminCourseRequest; canWrite: boolean; busy: boolean; locked: boolean; run: Run; actions: CourseRequestActions }) {
  const [declining, setDeclining] = React.useState(false);
  const [note, setNote] = React.useState("");
  const [letter, setLetter] = React.useState(false);
  const who = x.name ?? "student";
  const go = (d: CourseRequestDecision, label: string, doing: string) => (
    <button type="button" disabled={locked} onClick={() => void run(x, d)} className={btn.ink} aria-label={`${label}, ${who}`}>
      {busy ? doing : label}
    </button>
  );
  const back = (
    <button type="button" disabled={locked} onClick={() => void run(x, "take_back")} className={btn.quiet} aria-label={`Take back, ${who}`}>
      Take back
    </button>
  );
  return (
    <RowItem>
      <div className="flex min-w-0 flex-col gap-1">
        <span className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <StudentLink userId={x.userId}>{x.name ?? "Student"}</StudentLink>
          {x.status === "waiting" ? null : <Status tone={TONE[x.status]}>{x.kind === "certificate" && x.step === "printed" ? "Printed" : stateWords(x).word}</Status>}
        </span>
        <span className="type-body [overflow-wrap:anywhere]">{KIND_TITLE[x.kind]}</span>
        <span className="type-small text-muted-foreground [overflow-wrap:anywhere]">{askedLine(x)}</span>
        {standingLines(x.standing).length ? (
          <span className="flex min-w-0 flex-wrap gap-x-4 gap-y-1" data-testid="cert-standing">
            {standingLines(x.standing).map((l) => (
              <Status key={l.label} tone={l.met ? "ok" : "warn"}>{`${l.label} ${l.value}`}</Status>
            ))}
          </span>
        ) : null}
        {x.about ? <span className="type-small whitespace-pre-line [overflow-wrap:anywhere]">{x.about}</span> : null}
        {x.address ? (
          <span className="type-small whitespace-pre-line [overflow-wrap:anywhere]">
            {x.address.address}
            {"\n"}Phone {x.address.phone}
          </span>
        ) : null}
        {x.note ? <span className="type-small [overflow-wrap:anywhere]">Your reason: {x.note}</span> : null}
      </div>

      {declining ? (
        <form
          className="flex min-w-0 flex-col gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            void run(x, "decline", note.trim()).then((ok) => ok && setDeclining(false));
          }}
        >
          <Field label="Reason for the student">
            <input autoFocus required value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} className={control} />
          </Field>
          <span className="flex gap-2">
            <button type="submit" disabled={locked || !note.trim()} className={btn.danger}>
              {busy ? "Declining" : "Decline"}
            </button>
            <button type="button" disabled={locked} onClick={() => setDeclining(false)} className={btn.ghost}>
              Keep waiting
            </button>
          </span>
        </form>
      ) : (
        <span className="flex min-w-0 flex-wrap gap-2">
          {x.kind === "certificate" && x.credentialId && x.status === "preparing" ? (
            <a href={`/api/certificates/${encodeURIComponent(x.credentialId)}/pdf?view=1`} target="_blank" rel="noopener" className={btn.quiet}>
              Open certificate
            </a>
          ) : null}
          {canWrite && x.kind === "certificate" && !x.credentialId && x.status === "preparing" ? (
            <Link href={`/admin/credentials/studio?student=${x.userId}&quick=1`} className={btn.ink}>
              Give the certificate
            </Link>
          ) : null}
          {x.kind === "letter" && (x.status === "preparing" || (x.status === "ready" && x.letterSaved)) ? (
            <button type="button" aria-expanded={letter} onClick={() => setLetter((o) => !o)} className={x.status === "preparing" && !letter && !x.letterSaved ? btn.ink : btn.quiet}>
              {letter ? "Close letter" : x.letterSaved ? "Open letter" : "Write letter"}
            </button>
          ) : null}
          {!canWrite ? null : x.status === "waiting" ? (
            <>
              {go("approve", "Accept", "Accepting")}
              <button type="button" disabled={locked} onClick={() => setDeclining(true)} className={btn.quiet} aria-label={`Decline ${who}`}>
                Decline
              </button>
            </>
          ) : x.status === "preparing" ? (
            <>
              {x.kind === "certificate" ? (x.credentialId ? go("printed", "Mark printed", "Saving") : <button type="button" disabled={locked} onClick={() => void run(x, "printed")} className={btn.quiet} aria-label={`Mark printed, ${who}`}>Mark printed</button>) : x.letterSaved ? go("ready", "Mark ready", "Saving") : null}
              {back}
            </>
          ) : (
            <>
              {x.kind === "certificate" && x.step === "printed" ? (x.delivery === "post" ? go("posted", "Mark posted", "Saving") : go("collected", "Mark collected", "Saving")) : null}
              {back}
            </>
          )}
        </span>
      )}
      {letter ? <Letter x={x} canWrite={canWrite && x.status === "preparing"} actions={actions} /> : null}
    </RowItem>
  );
}

function Letter({ x, canWrite, actions }: { x: AdminCourseRequest; canWrite: boolean; actions: CourseRequestActions }) {
  const router = useRouter();
  const [l, setL] = React.useState<CourseLetter | null>(null);
  const [text, setText] = React.useState("");
  // What was typed in the letter that is not open now, so switching loses nothing.
  const [other, setOther] = React.useState<string | null>(null);
  const [picked, setPicked] = React.useState<"internship" | "recommendation" | null>(null);
  const [err, setErr] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const { letter } = actions;
  React.useEffect(() => {
    let live = true;
    void letter(x.id)
      .catch(() => ({ ok: false as const, error: UNREACHABLE }))
      .then((r) => {
        if (!live) return;
        if (!r.ok) return setErr(r.error);
        setL(r.data);
        setText(r.data.body);
      });
    return () => {
      live = false;
    };
  }, [x.id, letter]);

  if (!l) return err ? <p role="alert" className="type-small text-status-alert-fg">{err}</p> : <p className="type-small text-muted-foreground">Opening the letter</p>;
  const changed = text !== l.body || !l.saved;
  const kind = picked ?? letterKind(l.body);
  const pick = (to: "internship" | "recommendation") => {
    if (to === kind || !l.drafts) return;
    setOther(text);
    setText(other ?? l.drafts[to]);
    setPicked(to);
  };
  return (
    <div className="flex min-w-0 flex-col gap-3">
      {canWrite && l.drafts ? (
        <span role="group" aria-label="Which letter" className="flex min-w-0 flex-wrap gap-2">
          {(["internship", "recommendation"] as const).map((k) => (
            <button key={k} type="button" aria-pressed={kind === k} disabled={busy} onClick={() => pick(k)} className={chipClass(kind === k)}>
              {k === "internship" ? "Internship letter" : "Recommendation letter"}
            </button>
          ))}
        </span>
      ) : null}
      <Field label="Letter" hint="Made from saved facts. Fill in the parts in square brackets. If they joined online, say so. A blank line to sign is added at the end.">
        <textarea value={text} readOnly={!canWrite} onChange={(e) => setText(e.target.value)} maxLength={6000} rows={16} className={cn(control, "h-auto min-h-72 resize-y py-2 lg:pointer-fine:h-auto")} />
      </Field>
      {err ? (
        <p role="alert" className="type-small text-status-alert-fg [overflow-wrap:anywhere]">
          {err}
        </p>
      ) : null}
      <span className="flex min-w-0 flex-wrap gap-2">
        {canWrite && changed ? (
          <button
            type="button"
            disabled={busy || !text.trim()}
            className={btn.ink}
            onClick={async () => {
              setBusy(true);
              setErr(null);
              const r = await actions.keep(x.id, text).catch(() => ({ ok: false as const, error: UNREACHABLE }));
              setBusy(false);
              if (!r.ok) return setErr(r.error);
              setL(r.data);
              setText(r.data.body);
              toast.success("Letter saved.");
              router.refresh();
            }}
          >
            {busy ? "Saving" : "Save letter"}
          </button>
        ) : null}
        {!changed && hasBlank(text) ? <span className="self-center type-small text-status-alert-fg">{FILL_BLANKS}</span> : null}
        {!changed && !hasBlank(text) ? (
          <a href={`/api/admin/course-requests/${x.id}/letter`} download className={btn.quiet}>
            Download PDF
          </a>
        ) : null}
      </span>
    </div>
  );
}
