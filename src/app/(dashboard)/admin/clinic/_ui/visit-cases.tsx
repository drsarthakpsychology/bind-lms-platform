"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { StudentLink } from "@/components/admin/student-link";
import { BATCH_LABEL, PATIENT_DETAILS, cases, dayShort } from "@/components/clinic/format";
import type { ClinicAdminVisitCase, ClinicAdminVisitCases, ClinicOpdFileLink, ClinicVisitDecideBody, ClinicVisitDecideResult } from "@/lib/app-api/contract";
import { pdfCheckLines } from "@/lib/privacy/patient-details";
import { Block, Empty, Field, More, Rows, RowItem, Status, btn, control } from "../../_v2/kit";

/**
 * Case PDFs, one per student per OPD day. Accept is one tap on the row: the
 * cases count and the student is present that day (Undo takes both back).
 * Send back asks what to fix. Accepted ones have Take back.
 */

type R<T> = { ok: true; data: T } | { ok: false; error: string };
export type VisitCaseActions = {
  decide: (paperId: string, body: ClinicVisitDecideBody) => Promise<R<ClinicVisitDecideResult>>;
  link: (paperId: string) => Promise<R<ClinicOpdFileLink>>;
};
type Open = (v: ClinicAdminVisitCase, paperId?: string) => Promise<void>;
type Run = (v: ClinicAdminVisitCase, body: ClinicVisitDecideBody) => Promise<boolean>;
const LOST = { ok: false as const, error: "Could not reach the server." };

export function VisitCases({ data, actions, write }: { data: ClinicAdminVisitCases; actions: VisitCaseActions; write: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = React.useState<string | null>(null);

  const run: Run = async (v, body) => {
    if (busy || !v.paperId) return false;
    setBusy(v.paperId);
    const r = await actions.decide(v.paperId, body).catch(() => LOST);
    setBusy(null);
    if (!r.ok) {
      toast.error(r.error);
      return false;
    }
    const line = `${v.name ?? "Student"}: ${r.data.message}`;
    if (body.decision === "take_back") toast.success(line);
    else toast.success(line, { duration: 10_000, action: { label: "Undo", onClick: () => void run(v, { decision: "take_back" }) } });
    router.refresh();
    return true;
  };
  const open: Open = async (v, one) => {
    const paperId = one ?? v.paperId;
    if (!paperId) return;
    // The window opens on the tap itself (a later one is blocked by phones), then gets the private link.
    const w = window.open("", "_blank");
    const r = await actions.link(paperId).catch(() => LOST);
    if (!r.ok) {
      w?.close();
      toast.error(r.error);
    } else if (w) {
      w.opener = null;
      w.location.href = r.data.url;
    } else window.location.href = r.data.url;
  };

  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-6)]">
      <Block title="To accept" count={data.waiting.length || undefined}>
        {data.waiting.length ? <p className="type-small text-muted-foreground">{PATIENT_DETAILS.check}</p> : null}
        {data.waiting.length ? (
          <Rows label="Case PDFs to accept">
            {data.waiting.map((v) => (
              <Waiting key={v.assignmentId} v={v} write={write} busy={busy === v.paperId} locked={busy !== null} run={run} open={open} />
            ))}
          </Rows>
        ) : (
          <Empty>Nothing to accept.</Empty>
        )}
      </Block>

      {data.sentBack.length ? (
        <Block title="Sent back" count={data.sentBack.length}>
          <Rows label="Sent back to fix">
            {data.sentBack.map((v) => (
              <RowItem key={v.assignmentId}>
                <Who v={v} />
                {v.note ? <span className="type-small [overflow-wrap:anywhere]">To fix: {v.note}</span> : null}
                {write ? <TakeBack busy={busy === v.paperId} locked={busy !== null} onClick={() => void run(v, { decision: "take_back" })} /> : null}
              </RowItem>
            ))}
          </Rows>
        </Block>
      ) : null}

      {data.notSent.length ? (
        <More summary={`Came, nothing sent yet (${data.notSent.length})`}>
          <Rows label="Came, nothing sent yet">
            {data.notSent.map((v) => (
              <RowItem key={v.assignmentId}>
                <Who v={v} />
              </RowItem>
            ))}
          </Rows>
        </More>
      ) : null}

      {data.accepted.length ? (
        <More summary="Accepted">
          <Rows label="Accepted">
            {data.accepted.map((v) => (
              <RowItem key={v.assignmentId}>
                <Who v={v} />
                <span className="flex flex-wrap gap-2">
                  <button type="button" className={btn.ghost} onClick={() => void open(v)}>
                    Open PDF
                  </button>
                  {write ? <TakeBack busy={busy === v.paperId} locked={busy !== null} onClick={() => void run(v, { decision: "take_back" })} /> : null}
                </span>
              </RowItem>
            ))}
          </Rows>
        </More>
      ) : null}
    </div>
  );
}

function TakeBack({ busy, locked, onClick }: { busy: boolean; locked: boolean; onClick: () => void }) {
  return (
    <button type="button" disabled={locked} className={`${btn.quiet} self-start`} onClick={onClick}>
      {busy ? "Taking back" : "Take back"}
    </button>
  );
}

function Who({ v }: { v: ClinicAdminVisitCase }) {
  return (
    <span className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
      <span className="flex min-w-0 flex-col">
        <StudentLink userId={v.userId}>{v.name ?? "Student"}</StudentLink>
        <span className="type-small text-muted-foreground">
          {dayShort(v.date)}, {BATCH_LABEL[v.batch].toLowerCase()}
        </span>
      </span>
      <span className="flex flex-col items-end">
        {v.cases !== null ? <span className="type-body font-semibold type-num">{cases(v.cases)}</span> : null}
        {v.attendance === "absent" ? <Status tone="alert">Marked absent</Status> : v.attendance === "present" ? <Status tone="ok">Present</Status> : null}
      </span>
    </span>
  );
}

/** Open PDF; one button for each when an older app sent several for the day. */
function Pdfs({ v, open }: { v: ClinicAdminVisitCase; open: Open }) {
  const files = v.files && v.files.length > 1 ? v.files : null;
  if (!files)
    return (
      <button type="button" className={btn.quiet} onClick={() => void open(v)}>
        Open PDF
      </button>
    );
  return files.map((f, i) => (
    <button key={f.paperId} type="button" className={btn.quiet} title={f.name ?? undefined} onClick={() => void open(v, f.paperId)}>
      Open PDF {i + 1} of {files.length}
    </button>
  ));
}

function Waiting({ v, write, busy, locked, run, open }: { v: ClinicAdminVisitCase; write: boolean; busy: boolean; locked: boolean; run: Run; open: Open }) {
  const [back, setBack] = React.useState(false);
  const [note, setNote] = React.useState("");
  const [err, setErr] = React.useState<string | null>(null);
  return (
    <RowItem>
      <Who v={v} />
      {pdfCheckLines(v.check).map((l) => (
        <Status key={l} tone="warn">{l}</Status>
      ))}
      {back ? (
        <form
          className="flex min-w-0 flex-col gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!note.trim()) return setErr("Write what the student has to fix.");
            void run(v, { decision: "send_back", note: note.trim() });
          }}
        >
          <button type="button" disabled={locked} className={`${btn.quiet} self-start`} onClick={() => { setErr(null); setNote(PATIENT_DETAILS.note); }}>
            {PATIENT_DETAILS.reason}
          </button>
          <Field label="What to fix">
            <input autoFocus value={note} maxLength={500} onChange={(e) => { setErr(null); setNote(e.target.value); }} className={control} />
          </Field>
          {err ? (
            <p role="alert" className="type-small text-status-alert-fg">
              {err}
            </p>
          ) : null}
          <span className="flex gap-2">
            <button type="submit" disabled={locked} className={btn.ink}>
              {busy ? "Sending back" : "Send back"}
            </button>
            <button type="button" disabled={locked} className={btn.ghost} onClick={() => setBack(false)}>
              Keep waiting
            </button>
          </span>
        </form>
      ) : (
        <span className="flex flex-wrap gap-2">
          {write ? (
            <button type="button" disabled={locked} className={btn.ink} aria-label={`Accept ${v.name ?? "student"}, ${dayShort(v.date)}`} onClick={() => void run(v, { decision: "accept", ...(v.cases === null ? {} : { cases: v.cases }) })}>
              {busy ? "Accepting" : "Accept"}
            </button>
          ) : null}
          <Pdfs v={v} open={open} />
          {write ? (
            <button type="button" disabled={locked} className={btn.ghost} onClick={() => setBack(true)}>
              Send back
            </button>
          ) : null}
        </span>
      )}
    </RowItem>
  );
}
