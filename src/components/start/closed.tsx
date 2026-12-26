import { Wrench } from "lucide-react";
import type { AppClosed } from "@/lib/app-api/contract";
import { formatDateIST } from "@/lib/format";
import { timeOf } from "@/lib/calls/words";

/** What a student sees on the website while the app is closed for repairs: his words, and their next OPD. */
export function ClosedPage({ closed, nextOpd }: { closed: AppClosed; nextOpd: { date: string; time: string | null } | null }) {
  return (
    <section data-testid="app-closed" className="mx-auto flex max-w-xl flex-col items-start gap-5 py-10 sm:py-16">
      <span className="grid size-14 place-items-center rounded-full bg-primary text-primary-foreground" aria-hidden>
        <Wrench className="size-7" />
      </span>
      <div className="space-y-2">
        <h1 className="type-h1 [text-wrap:balance]">Closed for repairs</h1>
        <p className="type-body whitespace-pre-line text-muted-foreground">{closed.message}</p>
        {closed.backAt ? <p className="type-body">Open again around {timeOf(closed.backAt)}.</p> : null}
      </div>
      <p className="type-body">
        {nextOpd ? (
          <>
            Your next OPD: <strong>{formatDateIST(nextOpd.date)}</strong>
            {nextOpd.time ? `, ${nextOpd.time}` : ""}
          </>
        ) : (
          "You have no OPD day coming up."
        )}
      </p>
    </section>
  );
}
