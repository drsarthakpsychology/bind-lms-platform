import { instantClock } from "@/components/clinic/format";

/** Under "Went, got no case": what the student wrote, and whether they tapped that they reached. `reachedAt` undefined: not known here. */
export function NoCaseLines({ note, reachedAt }: { note: string | null; reachedAt?: string | null }) {
  return (
    <span className="flex min-w-0 flex-col gap-0.5">
      {note ? <span className="type-small [overflow-wrap:anywhere]">{note}</span> : null}
      {reachedAt === undefined ? null : <span className="type-small text-muted-foreground type-num">{reachedAt ? `Tapped reached at ${instantClock(reachedAt)}` : "Did not tap reached"}</span>}
    </span>
  );
}
