"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Award, Download, FileText, FolderDown } from "lucide-react";

import type { Res } from "@/components/clinic/result";
import { Choices, Row, RowList, Section, StatusWord, SuccessMark } from "@/components/ds";
import { fieldClass, labelClass, primaryButton, quietButton, textButton } from "@/components/ds/parts";
import type { CourseRequest, CourseRequestBody, CourseRequestKind, MyCourseRequests } from "@/lib/app-api/contract";
import { istDay, longDate } from "@/lib/certificates/kinds";
import { askedLine, KIND_TITLE, standingLines, stateWords } from "@/lib/course-end/words";
import { cn } from "@/lib/utils";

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

export function MyRequests({ data, send, cancel }: { data: MyCourseRequests; send: Send; cancel: Cancel }) {
  const router = useRouter();
  const [asking, setAsking] = React.useState<CourseRequestKind | null>(null);
  const [sent, setSent] = React.useState<string | null>(null);
  const has = (k: CourseRequestKind) => data.items.some((r) => r.kind === k && isOpen(r));

  const options: { kind: CourseRequestKind; icon: React.ReactNode; meta: string; open: boolean }[] = [
    { kind: "letter", icon: <FileText />, meta: "For a course, a job or an internship", open: true },
    { kind: "certificate", icon: <Award />, meta: !data.certificate ? "Opens once your certificate has been given" : has("certificate") ? "You have asked for this" : "Ask any time. By post, or collect it from us", open: data.certificate && !has("certificate") },
    { kind: "data", icon: <FolderDown />, meta: has("data") ? "You have asked for this" : "Everything kept about you, in one file", open: !has("data") },
  ];

  return (
    <>
      {data.items.length ? (
        <Section title="Asked for">
          <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
            {data.items.map((r) => (
              <Mine key={r.id} r={r} cancel={cancel} onChange={() => router.refresh()} />
            ))}
          </ul>
        </Section>
      ) : null}

      {sent ? (
        <div role="status" className="ds-success flex min-w-0 items-center gap-3">
          <SuccessMark size={32} />
          <p className="type-body font-semibold">{sent}</p>
        </div>
      ) : null}

      <Section title={asking ? KIND_TITLE[asking] : "Ask for"}>
        {asking ? (
          <AskForm
            key={asking}
            kind={asking}
            standing={data.standing}
            send={send}
            onClose={() => setAsking(null)}
            onSent={() => {
              setSent("Sent. You will get a notice when it moves.");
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
                    onClick={() => {
                      setSent(null);
                      setAsking(o.kind);
                    }}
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

function AskForm({ kind, standing, send, onClose, onSent }: { kind: CourseRequestKind; standing?: MyCourseRequests["standing"]; send: Send; onClose: () => void; onSent: () => void }) {
  const [purpose, setPurpose] = React.useState("");
  const [addressedTo, setAddressedTo] = React.useState("");
  const [neededBy, setNeededBy] = React.useState("");
  const [about, setAbout] = React.useState("");
  const [delivery, setDelivery] = React.useState<"post" | "collect">("post");
  const [address, setAddress] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState<string | null>(null);
  // The same id on a second try, so a form that did arrive is not stored twice.
  const id = React.useRef<string | null>(null);
  const today = istDay(new Date());

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    const clientId = (id.current ??= formId());
    const body: CourseRequestBody =
      kind === "letter"
        ? { kind, purpose: purpose.trim(), addressedTo: addressedTo.trim(), neededBy: neededBy || null, about: about.trim(), clientId }
        : kind === "data"
          ? { kind, clientId }
          : delivery === "post"
            ? { kind, delivery, address: address.trim(), phone: phone.trim(), clientId }
            : { kind, delivery, clientId };
    setBusy(true);
    setErr(null);
    const r = await send(body).catch(() => ({ ok: false as const, error: UNREACHABLE }));
    setBusy(false);
    if (!r.ok) return setErr(`Not sent. ${r.error}`);
    onSent();
  }

  return (
    <form onSubmit={submit} className="flex min-w-0 flex-col gap-5">
      {kind === "letter" ? (
        <>
          <Box label="What is it for?">
            <input required maxLength={200} value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="Master's in clinical psychology" className={fieldClass} />
          </Box>
          <Box label="Who is it written to?">
            <input required maxLength={200} value={addressedTo} onChange={(e) => setAddressedTo(e.target.value)} placeholder="The admissions office, name of the college" className={fieldClass} />
          </Box>
          <Box label="When do you need it? (optional)">
            <input type="date" min={today} value={neededBy} onChange={(e) => setNeededBy(e.target.value)} className={fieldClass} />
          </Box>
          <Box label="A few lines about you">
            <textarea required rows={5} maxLength={1500} value={about} onChange={(e) => setAbout(e.target.value)} placeholder="What you did here, and what you want to do next" className={cn(fieldClass, "min-h-32 resize-y")} />
          </Box>
        </>
      ) : null}
      {kind === "certificate" ? (
        <>
          <Standing standing={standing} />
          <Choices label="How do you want it?" options={[{ id: "post", label: "Send by post" }, { id: "collect", label: "I will collect it" }]} value={delivery} onChange={setDelivery} />
          {delivery === "post" ? (
            <>
              <Box label="Full address with PIN code">
                <textarea required rows={4} maxLength={500} autoComplete="street-address" value={address} onChange={(e) => setAddress(e.target.value)} className={cn(fieldClass, "min-h-28 resize-y")} />
              </Box>
              <Box label="Phone number for the delivery">
                <input required type="tel" minLength={8} maxLength={25} autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className={fieldClass} />
              </Box>
              <p className="type-small text-muted-foreground">Only the admin sees your address.</p>
            </>
          ) : null}
        </>
      ) : null}
      {kind === "data" ? <p className="type-body">You get one file with everything VIBHA keeps about you. It opens here for 7 days once the admin approves it.</p> : null}
      {err ? (
        <p role="alert" className="type-small text-status-alert-fg [overflow-wrap:anywhere]">
          {err}
        </p>
      ) : null}
      <div className="flex min-w-0 flex-wrap items-center gap-3">
        <button type="submit" disabled={busy} aria-busy={busy} className={primaryButton}>
          {busy ? "Sending" : "Send request"}
        </button>
        <button type="button" disabled={busy} onClick={onClose} className={textButton}>
          Back
        </button>
      </div>
    </form>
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

function Box({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5">
      <span className={labelClass}>{label}</span>
      {children}
    </label>
  );
}
