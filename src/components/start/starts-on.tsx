import { CalendarCheck2 } from "lucide-react";
import { formatDateIST } from "@/lib/format";

/** The page a student added ahead sees until their first day: when it is, and that nothing is missed meanwhile. */
export function StartsOnPage({ day, name }: { day: string; name?: string | null }) {
  const first = (name ?? "").trim().split(/\s+/)[0];
  return (
    <section data-testid="starts-on" className="mx-auto flex max-w-xl flex-col items-start gap-5 py-10 sm:py-16">
      <span className="grid size-14 place-items-center rounded-full bg-primary text-primary-foreground" aria-hidden>
        <CalendarCheck2 className="size-7" />
      </span>
      <div className="space-y-2">
        <h1 className="type-title [text-wrap:balance]">
          {first ? `${first}, you start on ` : "You start on "}
          <span className="whitespace-nowrap">{formatDateIST(day)}</span>
        </h1>
        <p className="type-body text-muted-foreground">Your place is ready. Lectures, classes and OPD open here on that day.</p>
      </div>
      <ul className="space-y-2 type-body">
        <li>Nothing counts before then. No attendance, no leave, no OPD.</li>
        <li>You do not need to do anything until that day.</li>
      </ul>
    </section>
  );
}
