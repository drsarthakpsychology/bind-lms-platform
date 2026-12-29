"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, PhoneCall } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { cn } from "@/lib/utils";
import { formatDate, formatTime, slotKey } from "@/lib/appointments/slots";
import { BOOKING_STATUS_LABEL, type Booking, type BookingStatus } from "@/lib/appointments/types";
import { bookCall } from "./actions";

const STATUS_TONE: Record<BookingStatus, string> = {
  pending: "border-status-pending-fg bg-status-pending-bg text-status-pending-fg",
  accepted: "border-foreground bg-status-success-bg text-status-success-fg",
  rejected: "border-status-alert-fg bg-status-alert-bg text-status-alert-fg",
  completed: "border-foreground/30 bg-muted text-muted-foreground",
};

function StatusPill({ status }: { status: BookingStatus }) {
  return <span className={cn("rounded-full border-2 px-2 py-0.5 text-caption font-bold", STATUS_TONE[status])}>{BOOKING_STATUS_LABEL[status]}</span>;
}

/**
 * The Help screen's call booking: pick a date, pick a slot, send. The list
 * under it shows this student's upcoming and previous calls with their status.
 * The server checks the slot again on submit, so a slot already taken never
 * double-books.
 */
export function BookingPanel({
  isAdmin,
  ready,
  cohortName,
  dates,
  times,
  taken,
  bookings,
}: {
  isAdmin: boolean;
  ready: boolean;
  cohortName: string | null;
  dates: string[];
  times: string[];
  taken: string[];
  bookings: Booking[];
}) {
  const router = useRouter();
  const takenSet = React.useMemo(() => new Set(taken), [taken]);
  const [date, setDate] = React.useState<string>(dates[0] ?? "");
  const [time, setTime] = React.useState<string>("");
  const [note, setNote] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [done, setDone] = React.useState(false);

  async function submit() {
    if (busy) return;
    if (!date || !time) {
      setError("Pick a date and a time.");
      return;
    }
    setBusy(true);
    setError(null);
    const r = await bookCall({ date, time, note }).catch(() => ({ error: "Could not reach the server. Check your connection and try again." }) as { error: string | null });
    setBusy(false);
    if (r.error) {
      setError(r.error);
      return;
    }
    setDone(true);
    setNote("");
    router.refresh();
  }

  const upcoming = bookings.filter((b) => b.status === "pending" || b.status === "accepted").sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  const previous = bookings.filter((b) => b.status === "rejected" || b.status === "completed").sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`));

  return (
    <div className="space-y-8">
      <section aria-labelledby="book-call" className="rounded-2xl border-2 border-foreground bg-card p-4 sm:p-5">
        <h2 id="book-call" className="flex items-center gap-2 text-h3">
          <PhoneCall className="size-5 text-link" aria-hidden /> Book a call
        </h2>

        {isAdmin ? (
          <p className="mt-3 text-sm">This is the booking form students see. To review requests, open the admin Call bookings page.</p>
        ) : !ready ? (
          <p className="mt-3 text-sm">Call booking is not set up yet. Ask your admin to run the new database step.</p>
        ) : !cohortName ? (
          <p className="mt-3 text-sm">Call booking is open only to students in a running batch.</p>
        ) : done ? (
          <div className="mt-4 rounded-xl border-2 border-foreground/15 bg-background p-4 text-sm">
            <p className="font-semibold">Request sent.</p>
            <p className="mt-1 text-muted-foreground">The team will review it and confirm. Your status shows below.</p>
            <Button className="mt-3" variant="outline" size="sm" onClick={() => setDone(false)}>
              Book another
            </Button>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            <fieldset className="space-y-2">
              <legend className="mb-1 text-sm leading-none font-medium">Pick a day</legend>
              <div className="flex flex-wrap gap-2">
                {dates.map((d) => (
                  <button
                    key={d}
                    type="button"
                    aria-pressed={date === d}
                    onClick={() => {
                      setDate(d);
                      setTime("");
                    }}
                    className={cn(
                      "min-h-11 rounded-md border-2 px-3 text-small font-semibold transition-colors",
                      date === d ? "border-foreground bg-primary text-primary-foreground" : "border-foreground/25 bg-card text-foreground hover:border-foreground",
                    )}
                  >
                    {formatDate(d)}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="space-y-2">
              <legend className="mb-1 text-sm leading-none font-medium">Pick a time (India time)</legend>
              <div className="flex flex-wrap gap-2">
                {times.map((t) => {
                  const takenHere = takenSet.has(slotKey(date, t));
                  const selected = time === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      disabled={takenHere}
                      aria-pressed={selected}
                      onClick={() => setTime(t)}
                      className={cn(
                        "min-h-11 rounded-md border-2 px-3 text-small font-semibold transition-colors",
                        takenHere
                          ? "cursor-not-allowed border-foreground/15 bg-muted text-muted-foreground line-through"
                          : selected
                            ? "border-foreground bg-primary text-primary-foreground"
                            : "border-foreground/25 bg-card text-foreground hover:border-foreground",
                      )}
                    >
                      {formatTime(t)}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="space-y-1.5">
              <Label htmlFor="call-note">
                Anything to add? <span className="font-normal text-muted-foreground">(optional)</span>
              </Label>
              <Textarea id="call-note" rows={2} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} placeholder="What you want to talk about" />
            </div>

            {error ? (
              <Alert variant="destructive" role="alert">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            ) : null}

            <Button type="button" size="lg" disabled={busy || !date || !time} onClick={submit} className="w-full font-semibold">
              {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
              {busy ? "Sending" : "Send my request"}
            </Button>
          </div>
        )}
      </section>

      <section aria-labelledby="my-calls" className="space-y-3">
        <h2 id="my-calls" className="text-h3">Your calls</h2>
        {!ready || !bookings.length ? (
          <p className="rounded-2xl border-2 border-dashed border-foreground/30 p-4 text-sm text-muted-foreground">No calls yet.</p>
        ) : (
          <>
            <CallList label="Upcoming" items={upcoming} empty="Nothing coming up." />
            <CallList label="Previous" items={previous} empty="No previous calls." />
          </>
        )}
      </section>
    </div>
  );
}

function CallList({ label, items, empty }: { label: string; items: Booking[]; empty: string }) {
  return (
    <div className="space-y-2">
      <h3 className="text-small font-bold text-muted-foreground">
        {label} <span className="font-normal tabular-nums">({items.length})</span>
      </h3>
      {items.length ? (
        <ul className="divide-y-2 divide-foreground/10 overflow-hidden rounded-2xl border-2 border-foreground bg-card">
          {items.map((b) => (
            <li key={b.id} className="flex items-start justify-between gap-3 px-4 py-3">
              <div className="min-w-0">
                <p className="font-bold">
                  {formatDate(b.date)} at {formatTime(b.time)}
                </p>
                {b.note ? <p className="text-caption break-words text-muted-foreground">{b.note}</p> : null}
              </div>
              <StatusPill status={b.status} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border-2 border-dashed border-foreground/30 px-4 py-3 text-caption text-muted-foreground">{empty}</p>
      )}
    </div>
  );
}
