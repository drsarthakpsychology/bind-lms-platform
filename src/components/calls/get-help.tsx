"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MessageSquareWarning, PhoneCall } from "lucide-react";

import type { Res } from "@/components/clinic/result";
import { Section } from "@/components/ds";
import { quietButton, textButton } from "@/components/ds/parts";
import { SentScreen } from "@/components/forms/kit";
import { KitForm, type Hows } from "@/components/forms/kit-form";
import type { CallBookBody, CallResult, CallTopic, MyCall, MyCalls } from "@/lib/app-api/contract";
import { CALL_FIELDS, HELP_WORDS, PROBLEM_FIELDS, TOPICS, pastLine, problemTitle, reasonProblem, whenWords } from "@/lib/calls/words";
import { cn } from "@/lib/utils";
import { PickTime } from "./pick-time";

/**
 * Get help: book a call with the admin, or write a problem. The two choices
 * stand first; each opens its short form in its place. A problem goes to
 * Doubts and concerns as a private one, where the answer comes too.
 */
export type HelpActions = {
  book: (body: CallBookBody) => Promise<Res<MyCall>>;
  cancel: (id: string) => Promise<Res<CallResult>>;
  problem: (input: { title: string; body: string; markAs: "complaint" }) => Promise<{ error?: string | null; id?: string }>;
};
export type HelpView = "call" | "problem" | null;

const LOST = "Could not reach the server. Check your connection and send again.";
const formId = () => `call-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

export function GetHelp({ data, today, open = null, wasThere = null, actions, draftFor = null }: { data: MyCalls | null; today: string; /** Open straight on this form (from Today). */ open?: HelpView; /** The class they say they were in ("Were you there?"): the problem starts with it. */ wasThere?: string | null; actions: HelpActions; draftFor?: string | null }) {
  const router = useRouter();
  const canBook = Boolean(data?.ready && data.open && !data.next && data.days.length);
  const [view, setView] = React.useState<HelpView>(() => (open === "problem" ? "problem" : open === "call" && canBook ? "call" : null));
  const [done, setDone] = React.useState<{ title: string; line: string; href?: string } | null>(null);

  if (done) {
    return (
      <SentScreen title={done.title}>
        <p>{done.line}</p>
        <span className="mt-6 flex flex-wrap gap-2">
          {done.href ? (
            <Link href={done.href} className={quietButton}>
              Open it
            </Link>
          ) : null}
          <button type="button" className={quietButton} onClick={() => setDone(null)}>
            Back to Help
          </button>
        </span>
      </SentScreen>
    );
  }
  if (view === "call" && data) {
    return (
      <Section title={HELP_WORDS.book}>
        <BookForm
          data={data}
          today={today}
          book={actions.book}
          draftKey={draftFor ? `call:${draftFor}` : null}
          onClose={() => setView(null)}
          onDone={(c) => {
            setView(null);
            setDone({ title: "Booked", line: `${whenWords(c.startsAt, today)}. We call you on ${c.phone}.` });
            router.refresh();
          }}
        />
      </Section>
    );
  }
  if (view === "problem") {
    return (
      <Section title={HELP_WORDS.problem}>
        <KitForm
          fields={PROBLEM_FIELDS}
          how={{ topic: { names: TOPICS }, body: { max: 2000, check: reasonProblem } }}
          initial={wasThere ? { topic: "attendance", body: `I was in this session: ${wasThere}. ` } : undefined}
          // Its own draft, so an older unsent problem never takes the place of the class.
          draftKey={draftFor ? `problem:${draftFor}${wasThere ? `:${wasThere}` : ""}` : null}
          sendLabel="Send"
          beforeSend={() => <p className="type-small text-muted-foreground">{HELP_WORDS.private}</p>}
          onClose={() => setView(null)}
          onSend={async (a) => {
            const r = await actions.problem({ title: problemTitle(a.topic as CallTopic), body: str(a.body), markAs: "complaint" }).catch(() => ({ error: LOST, id: undefined }));
            if (r.error) return { ok: false, error: r.error };
            setView(null);
            setDone({ title: "Sent", line: "You get a notice when we answer.", href: r.id ? `/doubts/${r.id}` : undefined });
            return { ok: true };
          }}
        />
      </Section>
    );
  }

  const why = !data ? "Did not load. Refresh the page." : !data.ready || !data.open ? HELP_WORDS.closed : data.next ? HELP_WORDS.one : !data.days.length ? HELP_WORDS.noDays : `About ${data.minutes} minutes. ${HELP_WORDS.bookMeta}.`;
  return (
    <>
      {data?.next ? <Next c={data.next} today={today} cancel={actions.cancel} onChange={() => router.refresh()} /> : null}
      <Section title="What do you need?">
        <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
          <Choice icon={<PhoneCall />} title={HELP_WORDS.book} meta={why} onClick={canBook ? () => setView("call") : undefined} />
          <Choice icon={<MessageSquareWarning />} title={HELP_WORDS.problem} meta={HELP_WORDS.problemMeta} onClick={() => setView("problem")} />
        </ul>
        <p className="mt-3 type-small text-muted-foreground">
          <Link href="/doubts" className="font-semibold text-link underline-offset-4 hover:underline">
            Problems you sent, and our answers
          </Link>
        </p>
      </Section>
      {data?.past.length ? (
        <Section title="Earlier calls">
          <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
            {data.past.map((c) => (
              <li key={c.id} className="flex min-w-0 flex-col gap-0.5 py-3">
                <span className="type-body font-semibold type-num">{whenWords(c.startsAt, today)}</span>
                <span className="type-small text-muted-foreground [overflow-wrap:anywhere]">
                  {TOPICS[c.topic]}. {pastLine(c)}
                </span>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}
    </>
  );
}

function Choice({ icon, title, meta, onClick }: { icon: React.ReactNode; title: string; meta: string; onClick?: () => void }) {
  const body = (
    <>
      {icon}
      <span className="flex min-w-0 flex-col">
        <span className="type-body font-semibold">{title}</span>
        <span className="type-small text-muted-foreground">{meta}</span>
      </span>
    </>
  );
  const cls = "flex min-h-16 min-w-0 items-center gap-3 py-2.5 text-left [&_svg]:size-5 [&_svg]:shrink-0";
  return (
    <li className="min-w-0">
      {onClick ? (
        <button type="button" onClick={onClick} className={cn(cls, "ds-press -mx-2 w-[calc(100%+1rem)] cursor-pointer rounded-lg px-2 outline-none hover:bg-[var(--ds-tint)] focus-visible:ring-2 focus-visible:ring-ring")}>
          {body}
        </button>
      ) : (
        <div className={cls}>{body}</div>
      )}
    </li>
  );
}

function Next({ c, today, cancel, onChange }: { c: MyCall; today: string; cancel: HelpActions["cancel"]; onChange: () => void }) {
  const [sure, setSure] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState<string | null>(null);
  return (
    <section aria-label="Your call" className="flex min-w-0 flex-col gap-2 rounded-[var(--ds-radius,10px)] bg-[var(--tile-wash)] p-5">
      <h2 className="type-small font-semibold">Your call</h2>
      <p className="type-h2 type-num">{whenWords(c.startsAt, today)}</p>
      <p className="type-small [overflow-wrap:anywhere]">
        We call you on <span className="type-num">{c.phone}</span>, about {c.minutes} minutes. {TOPICS[c.topic]}: {c.reason}
      </p>
      {c.canCancel ? (
        sure ? (
          <span className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={busy}
              className={quietButton}
              onClick={async () => {
                setBusy(true);
                const r = await cancel(c.id).catch(() => ({ ok: false as const, error: LOST }));
                setBusy(false);
                if (r.ok) onChange();
                else setErr(r.error);
              }}
            >
              {busy ? "Cancelling" : "Yes, cancel it"}
            </button>
            <button type="button" disabled={busy} className={cn(textButton, "min-h-11")} onClick={() => setSure(false)}>
              Keep it
            </button>
          </span>
        ) : (
          <button type="button" className={cn(textButton, "min-h-11 self-start")} onClick={() => setSure(true)}>
            Cancel this call
          </button>
        )
      ) : null}
      {err ? (
        <p role="alert" className="type-small font-semibold text-status-alert-fg">
          {err}
        </p>
      ) : null}
    </section>
  );
}

function BookForm({ data, today, book, draftKey, onClose, onDone }: { data: MyCalls; today: string; book: HelpActions["book"]; draftKey: string | null; onClose: () => void; onDone: (c: MyCall) => void }) {
  const router = useRouter();
  // The same id on a second try, so a call that did arrive is not booked twice.
  const [clientId] = React.useState(formId);
  const free = new Set(data.days.flatMap((d) => d.times.map((t) => t.startsAt)));
  const how: Hows = {
    startsAt: {
      keep: false,
      missing: "Pick a time.",
      say: (v) => whenWords(String(v), today),
      check: (v) => (free.has(String(v)) ? null : HELP_WORDS.taken),
      draw: (q) => <PickTime id={q.id} label={q.label} error={q.error} days={data.days} today={today} value={q.value} onChange={q.onChange} />,
    },
    topic: { names: TOPICS },
    reason: { max: 600, check: reasonProblem },
    phone: { check: (v) => (String(v).replace(/\D/g, "").length < 8 ? "Enter a valid phone number." : null) },
  };
  return (
    <KitForm
      fields={CALL_FIELDS}
      how={how}
      initial={data.phone ? { phone: data.phone } : undefined}
      draftKey={draftKey}
      sendLabel="Book the call"
      sendingLabel="Booking"
      onClose={onClose}
      onSend={async (a) => {
        const r = await book({ startsAt: str(a.startsAt), topic: a.topic as CallTopic, reason: str(a.reason), phone: str(a.phone), clientId }).catch(() => ({ ok: false as const, error: LOST }));
        if (!r.ok) {
          // Someone was faster: the free times are read again.
          if (r.error === HELP_WORDS.taken) router.refresh();
          return { ok: false, error: r.error };
        }
        onDone(r.data);
        return { ok: true };
      }}
    />
  );
}
