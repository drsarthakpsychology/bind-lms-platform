"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Award, Download, FileText, FolderDown } from "lucide-react";

import type { Res } from "@/components/clinic/result";
import { Row, RowList, Section, StatusWord } from "@/components/ds";
import { SentScreen } from "@/components/forms/kit";
import { KitForm } from "@/components/forms/kit-form";
import { labelClass, quietButton, textButton } from "@/components/ds/parts";
import type { CourseRequest, CourseRequestBody, CourseRequestKind, MyCourseRequests } from "@/lib/app-api/contract";
import { istDay, longDate } from "@/lib/certificates/kinds";
import { askedLine, KIND_TITLE, standingLines, stateWords } from "@/lib/course-end/words";
import { cn } from "@/lib/utils";
import { DATA_LINE, REQUEST_FIELDS, requestBody, requestHow } from "./request-form";

/**
 * My requests. What was asked for comes first, with where it stands. Under it,
 * the three things a student can ask for; picking one opens its short form.
 */

type Send = (body: CourseRequestBody) => Promise<Res<CourseRequest>>;
type Cancel = (id: string) => Promise<Res<unknown>>;

const UNREACHABLE = "Could not reach the server. Check your connection and send again.";
const TONE = { waiting: "ink", preparing: "ink", ready: "good", declined: "alert", withdrawn: "quiet" } as const;
const formId = () => `cr-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
const isOpen = (r: CourseRequest) => r.status === "waiting" || r.status === "preparing";

export function MyRequests({ data, send, cancel, draftFor = null, ask = null }: { /** Open straight on this form (from the Certificates page). */ ask?: CourseRequestKind | null;  data: MyCourseRequests; send: Send; cancel: Cancel; /** Whose unsent answers wait in this browser. */ draftFor?: string | null }) {
  const router = useRouter();
  const [asking, setAsking] = React.useState<CourseRequestKind | null>(() => (ask && !data.items.some((r) => r.kind === ask && isOpen(r)) ? ask : null));
  const [sent, setSent] = React.useState(false);
  const has = (k: CourseRequestKind) => data.items.some((r) => r.kind === k && isOpen(r));

  const options: { kind: CourseRequestKind; icon: React.ReactNode; meta: string; open: boolean }[] = [
    { kind: "letter", icon: <FileText />, meta: "For a course, a job or an internship", open: true },
    { kind: "certificate", icon: <Award />, meta: !data.certificate ? "Opens once your certificate has been given" : has("certificate") ? "You have asked for this" : "Ask any time. By post, or collect it from us", open: data.certificate && !has("certificate") },
    { kind: "data", icon: <FolderDown />, meta: has("data") ? "You have asked for this" : "Everything kept about you, in one file", open: !has("data") },
  ];

  if (sent) {
    return (
      <SentScreen title="Sent">
        <p>You will get a notice when it moves.</p>
        <button type="button" className={cn(quietButton, "mt-6")} onClick={() => setSent(false)}>
          See my requests
        </button>
      </SentScreen>
    );
  }
  return (
    <>
      {data.items.length && !asking ? (
        <Section title="Asked for">
          <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
            {data.items.map((r) => (
              <Mine key={r.id} r={r} cancel={cancel} onChange={() => router.refresh()} />
            ))}
          </ul>
        </Section>
      ) : null}

      <Section title={asking ? KIND_TITLE[asking] : "Ask for"}>
        {asking ? (
          <AskForm
            key={asking}
            kind={asking}
            standing={data.standing}
            phone={data.phone ?? null}
            send={send}
            draftKey={draftFor ? `request:${draftFor}:${asking}` : null}
            onClose={() => setAsking(null)}
            onSent={() => {
              setSent(true);
              setAsking(null);
              router.refresh();
            }}
          />
        ) : (
          <RowList>
            {options.map((o) =>
              o.open ? (
                <li key={o.kind} className="min-w-0">
                  <button
                    type="button"
                    onClick={() => setAsking(o.kind)}
                    className="ds-press -mx-2 flex min-h-16 w-[calc(100%+1rem)] min-w-0 cursor-pointer items-center gap-3 rounded-lg px-2 py-2.5 text-left outline-none hover:bg-[var(--ds-tint)] focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-5 [&_svg]:shrink-0"
                  >
                    {o.icon}
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="type-body font-semibold">{KIND_TITLE[o.kind]}</span>
                      <span className="type-small text-muted-foreground">{o.meta}</span>
                    </span>
                    <span aria-hidden className="text-muted-foreground">›</span>
                  </button>
                </li>
              ) : (
                <Row key={o.kind} icon={o.icon} title={KIND_TITLE[o.kind]} meta={o.meta} />
              ),
            )}
          </RowList>
        )}
      </Section>
    </>
  );
}

function Mine({ r, cancel, onChange }: { r: CourseRequest; cancel: Cancel; onChange: () => void }) {
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState<string | null>(null);
  const s = stateWords(r);
  const closed = r.kind === "data" && r.status === "ready" && !r.canDownload;
  return (
    <li className="flex min-w-0 flex-col gap-1.5 py-4">
      <span className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="type-body font-semibold">{KIND_TITLE[r.kind]}</span>
        <StatusWord tone={closed ? "quiet" : TONE[r.status]}>{s.word}</StatusWord>
      </span>
      <span className="type-small text-muted-foreground [overflow-wrap:anywhere]">{askedLine(r)}</span>
      {s.line ? <span className="type-small">{s.line}</span> : null}
      {r.status === "declined" && r.note ? <span className="type-small [overflow-wrap:anywhere]">Reason: {r.note}</span> : null}
      {r.canDownload ? (
        <span className="mt-1 flex min-w-0 flex-wrap items-center gap-3">
          <a href={`/api/me/requests/${r.id}/file`} download className={quietButton}>
            <Download aria-hidden />
            Download my data
          </a>
          {r.readyUntil ? <span className="type-small text-muted-foreground">Until {longDate(istDay(r.readyUntil))}</span> : null}
        </span>
      ) : null}
      {r.status === "waiting" ? (
        <button
          type="button"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            setErr(null);
            const res = await cancel(r.id).catch(() => ({ ok: false as const, error: UNREACHABLE }));
            setBusy(false);
            if (!res.ok) setErr(res.error);
            onChange();
          }}
          className={cn(textButton, "self-start")}
        >
          {busy ? "Cancelling" : "Cancel request"}
        </button>
      ) : null}
      {err ? (
        <span role="alert" className="type-small text-status-alert-fg">
          {err}
        </span>
      ) : null}
    </li>
  );
}

function AskForm({ kind, standing, phone, send, draftKey, onClose, onSent }: { kind: CourseRequestKind; standing?: MyCourseRequests["standing"]; phone: string | null; send: Send; draftKey: string | null; onClose: () => void; onSent: () => void }) {
  // The same id on a second try, so a form that did arrive is not stored twice.
  const [clientId] = React.useState(formId);
  const [today] = React.useState(() => istDay(new Date()));
  return (
    <div className="flex w-full max-w-xl min-w-0 flex-col gap-6">
      {kind === "certificate" ? <Standing standing={standing} /> : null}
      <KitForm
        fields={REQUEST_FIELDS[kind]}
        initial={kind === "certificate" && phone ? { phone } : undefined}
        how={{ ...requestHow(today), address: { ...requestHow(today).address, area: { autoComplete: "street-address" } } }}
        draftKey={kind === "data" ? null : draftKey}
        sendLabel="Send request"
        beforeSend={kind === "data" ? () => <p className="type-body">{DATA_LINE}</p> : undefined}
        onClose={onClose}
        onSend={async (a) => {
          const r = await send(requestBody(kind, a, clientId)).catch(() => ({ ok: false as const, error: UNREACHABLE }));
          if (!r.ok) return { ok: false, error: `Not sent. ${r.error}` };
          onSent();
          return { ok: true };
        }}
      />
    </div>
  );
}

/** What is done so far, beside the certificate request. It never stops the student from asking. */
function Standing({ standing }: { standing?: MyCourseRequests["standing"] }) {
  const lines = standingLines(standing);
  if (!lines.length) return null;
  return (
    <div className="flex min-w-0 flex-col gap-2" data-testid="cert-standing">
      <p className={labelClass}>What you have done</p>
      <dl className="divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
        {lines.map((l) => (
          <div key={l.label} className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 py-2.5">
            <dt className="type-body font-semibold">{l.label}</dt>
            <dd className="type-body tabular-nums">
              {l.value} <StatusWord tone={l.met ? "good" : "quiet"}>{l.met ? "Done" : "Not yet"}</StatusWord>
            </dd>
          </div>
        ))}
      </dl>
      <p className="type-small text-muted-foreground">You can ask now either way. The admin decides.</p>
    </div>
  );
}
