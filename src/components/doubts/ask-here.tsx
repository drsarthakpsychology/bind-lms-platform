"use client";

import * as React from "react";
import Link from "next/link";
import { MessageCircleQuestion } from "lucide-react";

import { DetailsFound } from "@/components/forms/details-found";
import { MobileBottomSheet } from "@/components/mobile/mobile-bottom-sheet";
import { flush, keep, keepFor, type KeptDoubt } from "@/lib/doubts/outbox";
import { askWords, placeLine, samePlace, WRONG_TEXT, type DoubtPlace } from "@/lib/doubts/place";
import { useDraft } from "@/lib/hooks/use-draft";
import { findPatientDetails, type PatientDetail } from "@/lib/privacy/patient-details";
import { cn } from "@/lib/utils";

/**
 * The one Ask button for every learning page and question. It sits in the page
 * (never floating over content), opens a sheet with one box and Send, carries
 * where the student was, and shows the answer here once there is one.
 * Never place it inside a running timed test.
 */

// Loaded when first needed, so a page that carries the button does not carry the server code with it.
const actions = () => import("@/app/(dashboard)/doubts/actions");

type Spots = Awaited<ReturnType<Awaited<ReturnType<typeof actions>>["myDoubtSpots"]>>;
let cache: { at: number; value: Promise<Spots | undefined> } | null = null;

/** One read a minute, shared by every button on the page. undefined: could not ask (offline). */
function spots(fresh = false): Promise<Spots | undefined> {
  if (fresh || !cache || Date.now() - cache.at > 60_000) {
    const value = actions()
      .then((a) => a.myDoubtSpots())
      .catch(() => {
        cache = null;
        return undefined;
      });
    cache = { at: Date.now(), value };
  }
  return cache.value;
}

/** For tests. */
export const forgetSpots = () => (cache = null);

const send = async (d: KeptDoubt) => (await actions()).askDoubt({ title: d.title, body: d.body, place: d.place, clientId: d.clientId, expectUser: d.owner, acceptConduct: d.acceptConduct, falseAlarm: d.falseAlarm });
const newId = () => `w${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
const small = "inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-link outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring";

export function AskHere({ place: at, className }: { place: Omit<DoubtPlace, "path"> & { path?: string }; className?: string }) {
  // The path only matters once the page is in the browser (sending, and matching answers).
  const place: DoubtPlace = { ...at, path: at.path ?? (typeof window === "undefined" ? "/study" : window.location.pathname) };
  const [data, setData] = React.useState<Spots | undefined>(undefined);
  const [open, setOpen] = React.useState(false);
  // Kept on this device as it is typed, for this student and this place, until it is sent.
  const spot = `${place.path}:${place.q?.key ?? ""}`;
  const { value: text, setValue: setText } = useDraft(`ask:${data?.owner ?? ""}:${spot}`, "", { adoptFrom: `ask::${spot}` });
  const [wrong, setWrong] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [note, setNote] = React.useState<string | null>(null);
  const [patient, setPatient] = React.useState<PatientDetail[] | null>(null);
  const clientId = React.useRef("");

  React.useEffect(() => {
    let live = true;
    const run = async () => {
      let next = await spots();
      if (next && (await flush(next.owner, send))) next = await spots(true);
      if (live) setData(next);
    };
    void run();
    const online = () => void run();
    window.addEventListener("online", online);
    return () => {
      live = false;
      window.removeEventListener("online", online);
    };
  }, []);

  // Closed for this account (or an admin): no button.
  if (data === null) return null;

  const mine = data?.items.filter((d) => d.place && samePlace(d.place, place)) ?? [];
  const answered = mine.find((d) => d.answer);
  const asked = answered ?? mine[0];
  const sending: DoubtPlace = { ...place, ...(wrong && place.q ? { wrong: true } : {}) };
  const needsRules = data?.conduct && !data.conduct.accepted ? data.conduct : null;

  async function submit(falseAlarm = false) {
    const words = askWords(text, wrong);
    if (!words) return setNote("Write your question first.");
    setNote(null);
    // Checked here first: words kept for later must not be refused when nobody is looking.
    const found = falseAlarm ? [] : findPatientDetails(words.title, words.body);
    setPatient(found.length ? found : null);
    if (found.length) return;
    setBusy(true);
    clientId.current ||= newId();
    const d: KeptDoubt = { clientId: clientId.current, owner: data?.owner ?? "", ...words, place: sending, acceptConduct: needsRules ? true : undefined, ...(falseAlarm ? { falseAlarm: true } : {}) };
    let error: string | null;
    try {
      error = (await send({ ...d, owner: d.owner })).error;
    } catch {
      error = "offline";
    }
    setBusy(false);
    if (error && error !== "offline" && !keepFor(error)) return setNote(error);
    if (error && !d.owner) return setNote("No internet. Your words are still here. Press Send again.");
    if (error) keep(d);
    setText("");
    setWrong(false);
    clientId.current = "";
    setNote(error ? "Saved. It will be sent when the internet is back." : "Sent. The answer will show here and in Doubts.");
    if (!error) setData(await spots(true));
  }

  return (
    // Enter and Space on these buttons are theirs, never the game's "Next".
    <div data-hotkeys="off" className={cn("flex min-w-0 flex-col items-start gap-1", className)}>
      {answered ? (
        <div className="w-full min-w-0 rounded-[var(--ds-radius,10px)] border-[1.5px] border-[var(--ds-card-line,currentColor)] bg-card p-3 text-left">
          <p className="text-xs font-bold text-muted-foreground">{answered.answer?.by === "faculty" ? "VIBHA answered your doubt" : "Your doubt has an answer"}</p>
          <p className="mt-1 line-clamp-6 text-sm whitespace-pre-line [overflow-wrap:anywhere]">{answered.answer?.body}</p>
        </div>
      ) : null}
      <div className="flex flex-wrap items-center gap-x-3">
        <button type="button" className={small} onClick={() => { setNote(null); setOpen(true); }}>
          <MessageCircleQuestion className="size-4" aria-hidden /> Ask a doubt
        </button>
        {asked ? (
          <Link href={`/doubts/${asked.id}`} className={small}>
            {answered ? "Open it" : "See your doubt"}
          </Link>
        ) : null}
      </div>
      <MobileBottomSheet open={open} onOpenChange={setOpen} title="Ask a doubt" className="mx-auto max-w-xl">
        <form
          data-hotkeys="off"
          className="flex flex-col gap-3 text-left"
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <p className="text-sm text-muted-foreground [overflow-wrap:anywhere]">{placeLine(place)}</p>
          {place.q ? (
            <button
              type="button"
              aria-pressed={wrong}
              onClick={() => setWrong((w) => !w)}
              className={cn("min-h-11 self-start rounded-full border-2 border-foreground px-4 text-sm font-semibold", wrong ? "bg-foreground text-background" : "bg-card")}
            >
              {WRONG_TEXT}
            </button>
          ) : null}
          <textarea
            aria-label="Your question"
            rows={4}
            maxLength={4000}
            value={text}
            onChange={(e) => { setPatient(null); setText(e.target.value); }}
            placeholder={wrong ? "Why? (optional)" : "What is not clear?"}
            className="w-full rounded-md border-2 border-foreground bg-card px-3 py-2 text-base outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60"
          />
          {needsRules ? (
            <ul className="list-disc pl-5 text-xs text-muted-foreground">
              {needsRules.rules.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          ) : null}
          {patient ? <DetailsFound found={patient} busy={busy} onFalseAlarm={() => void submit(true)} /> : null}
          {note ? (
            <p role="status" className="text-sm font-semibold">
              {note}
            </p>
          ) : null}
          <button type="submit" disabled={busy || !askWords(text, wrong)} className="min-h-12 rounded-[var(--ds-radius,10px)] border-2 border-foreground bg-primary px-6 font-bold text-primary-foreground disabled:opacity-50">
            {busy ? "Sending" : needsRules ? "I agree, send" : "Send"}
          </button>
        </form>
      </MobileBottomSheet>
    </div>
  );
}
