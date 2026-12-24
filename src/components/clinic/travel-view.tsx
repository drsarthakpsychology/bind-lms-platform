"use client";

import * as React from "react";
import { Bus, Clock } from "lucide-react";
import { BackLink, primaryButton, quietButton } from "@/components/ds/parts";
import { KitForm, sayAnswer, type SendResult } from "@/components/forms/kit-form";
import { SentScreen } from "@/components/forms/kit";
import { HELD_FIELDS, heldBody, linkedLine, namesTogether, sameAsLast, travelAnswers, travelBody, travelErrors, travelFields, type HeldUpBody, type MyTravel, type TravelBody, type TravelItem } from "@/lib/forms/travel";
import { travelWords } from "@/lib/clinic/opd-day";
import { cn } from "@/lib/utils";
import { dayLong } from "./format";

type Res = { ok: true; data: MyTravel } | { ok: false; error: string };
type Actions = { travel: (b: TravelBody) => Promise<Res>; heldUp: (b: HeldUpBody) => Promise<Res> };

/** Travel details in one short line: "With Asha K. 2 guests. Back 5 January 2027, 6:30 pm." */
export function travelLine(i: Pick<TravelItem, "partner" | "guests" | "returnOn" | "returnTime">, linked?: readonly string[]): string {
  const back = [i.returnOn ? sayAnswer({ type: "date" }, i.returnOn) : "", i.returnTime ? sayAnswer({ type: "time" }, i.returnTime) : ""].filter(Boolean).join(", ");
  return [linked?.length ? `With ${namesTogether(linked)}` : i.partner ? `With ${i.partner}` : "Coming alone", i.guests ? `${i.guests} ${i.guests === 1 ? "guest" : "guests"}` : "", back ? `Back ${back}` : ""].filter(Boolean).join(". ") + ".";
}

/** My days to come: fill in travel for each, and say I am held up on the day itself. */
export function TravelView({ first, actions, late = false }: { first: MyTravel; actions: Actions; /** Opened from "Running late": today's form is there at once. */ late?: boolean }) {
  const [data, setData] = React.useState(first);
  const [open, setOpen] = React.useState<{ date: string; kind: "travel" | "held"; done?: boolean } | null>(late && first.days.some((d) => d.date === first.today) ? { date: first.today, kind: "held" } : null);
  const [busy, setBusy] = React.useState<string | null>(null);
  const [err, setErr] = React.useState<{ date: string; text: string } | null>(null);
  const item = (date: string) => data.items.find((i) => i.date === date);

  async function send(p: Promise<Res>): Promise<SendResult> {
    const r = await p;
    if (!r.ok) return r;
    setData(r.data);
    setOpen((o) => (o ? { ...o, done: true } : o));
    return { ok: true };
  }

  /** One tap: last time's answers for this day. */
  async function same(date: string) {
    if (!data.last) return;
    setBusy(date);
    setErr(null);
    const r = await actions.travel(sameAsLast(data.last, date, data.linked)).catch(() => ({ ok: false as const, error: "Could not reach the server. Try again." }));
    setBusy(null);
    if (r.ok) setData(r.data);
    else setErr({ date, text: r.error });
  }

  if (open) {
    const day = data.days.find((d) => d.date === open.date);
    const back = (
      <button type="button" className={cn(quietButton, open.done && "mt-5")} onClick={() => setOpen(null)}>
        Back to my days
      </button>
    );
    if (open.done) {
      return <SentScreen title={open.kind === "held" ? "Your admin can see it now." : "Travel saved."}>{back}</SentScreen>;
    }
    return (
      <div className="mx-auto w-full max-w-xl">
        {back}
        <p className="mt-6 mb-6 type-small font-bold text-link">
          {dayLong(open.date)}
          {day ? `, ${day.title}` : ""}
        </p>
        {open.kind === "travel" && data.linked?.length ? <p className="mb-6 rounded-[var(--ds-radius)] bg-[var(--tile-wash)] px-4 py-3 type-body [overflow-wrap:anywhere]">{linkedLine(data.linked)}</p> : null}
        {open.kind === "travel" ? (
          <KitForm
            fields={travelFields(data.linked)}
            initial={travelAnswers(item(open.date))}
            draftKey={`travel:${open.date}`}
            onSend={async (a) => {
              const errors = travelErrors(open.date, a);
              if (Object.keys(errors).length) return { ok: false, error: "Please check the answers marked below.", errors };
              return send(actions.travel(travelBody(open.date, a, data.linked?.length ? { partner: item(open.date)?.partner ?? null } : undefined)));
            }}
          />
        ) : (
          <KitForm fields={HELD_FIELDS} sendLabel="Tell the admin" onSend={(a) => send(actions.heldUp(heldBody(open.date, a)))} />
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-2xl">
      <BackLink href="/opd">My OPD days</BackLink>
      {!data.days.length ? <p className="mt-6 type-body text-muted-foreground">No OPD days or sessions are planned yet.</p> : null}
      <ul className="mt-4 space-y-3">
        {data.days.map((d) => {
          const i = item(d.date);
          const today = d.date === data.today;
          const travel = travelWords(data.partners?.[d.date] ?? []);
          return (
            <li key={d.date} className="rounded-[var(--ds-radius)] border-[1.5px] border-[var(--ds-card-line)] bg-card p-4">
              <h2 className="type-h3 [overflow-wrap:anywhere]">
                {today ? "Today, " : ""}
                {dayLong(d.date)}
              </h2>
              <p className="type-small text-muted-foreground [overflow-wrap:anywhere]">{d.title}</p>
              {travel ? <p className="mt-1 type-small font-semibold [overflow-wrap:anywhere]">{travel}</p> : null}
              {i?.held ? <p className="mt-3 type-small font-semibold">Held up: {i.held.reason}. Reaching at {sayAnswer({ type: "time" }, i.held.newTime)}.</p> : null}
              {i?.filled ? <p className="mt-3 type-small [overflow-wrap:anywhere]">{travelLine(i, data.linked)}</p> : null}
              {!i?.filled && data.last ? <p className="mt-3 type-small text-muted-foreground [overflow-wrap:anywhere]">Last time: {travelLine(data.last, data.linked)}</p> : null}
              {err?.date === d.date ? (
                <p role="alert" className="mt-3 type-small text-status-alert-fg">
                  {err.text}
                </p>
              ) : null}
              <div className="mt-4 flex flex-wrap gap-2">
                {today ? (
                  <button type="button" className={cn(primaryButton, "flex-1 basis-44")} onClick={() => setOpen({ date: d.date, kind: "held" })}>
                    <Clock aria-hidden /> {i?.held ? "Change my new time" : "Running late"}
                  </button>
                ) : null}
                {!i?.filled && data.last ? (
                  <button type="button" disabled={busy !== null} className={cn(quietButton, "min-h-[3.25rem] flex-1 basis-44")} onClick={() => void same(d.date)} aria-label={`Same as last time, ${dayLong(d.date)}`}>
                    {busy === d.date ? "Saving" : "Same as last time"}
                  </button>
                ) : null}
                <button type="button" className={cn(quietButton, "min-h-[3.25rem] flex-1 basis-44")} onClick={() => setOpen({ date: d.date, kind: "travel" })} aria-label={`${i?.filled ? "Change" : "Add"} travel details, ${dayLong(d.date)}`}>
                  <Bus aria-hidden /> {i?.filled ? "Change" : "Add travel details"}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
