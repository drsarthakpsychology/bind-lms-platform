import type { ClinicPlaceBoard } from "@/lib/app-api/contract";
import type { OpdStand, OpdStandKind } from "@/lib/clinic/opd-stand";
import type { OpdDayRow } from "@/lib/clinic/opd-days";
import type { SeatDay } from "@/lib/clinic/place";
import { Status } from "../../_v2/kit";

/** One OPD session of the calendar: who is on it, and for today, past and cancelled days one word for each. */
export type StandDay = Omit<SeatDay, "people"> & { people: { userId: string; name: string | null; stand?: OpdStand }[]; cancelled?: boolean; href?: string | null };

/** Days that are over come from the real sessions, so they show without a published schedule. What is open comes from the schedule when there is one. */
export function standDays(rows: readonly OpdDayRow[], board: Pick<ClinicPlaceBoard, "sessions"> | null, today: string, hrefOf: (sessionId: string) => string): StandDay[] {
  const out = new Map<string, StandDay>();
  for (const r of rows) {
    const said = r.date <= today || r.cancelled;
    out.set(`${r.date}|${r.batch}`, { date: r.date, batch: r.batch, cancelled: r.cancelled, href: r.sessionId ? hrefOf(r.sessionId) : null, people: r.people.map(({ userId, name, kind, word, line }) => ({ userId, name, ...(said ? { stand: { kind, word, line } } : {}) })) });
  }
  for (const s of board?.sessions ?? []) {
    const key = `${s.date}|${s.batch}`;
    const had = out.get(key);
    if (had?.cancelled) continue;
    const stand = new Map(had?.people.map((p) => [p.userId, p.stand]));
    const gone = s.date <= today ? (had?.people.filter((p) => p.stand?.kind === "moved" && !s.people.some((x) => x.userId === p.userId)) ?? []) : [];
    out.set(key, { date: s.date, batch: s.batch, href: had?.href ?? null, people: [...s.people.map((p) => ({ userId: p.userId, name: p.name, ...(stand.get(p.userId) ? { stand: stand.get(p.userId) } : {}) })), ...gone] });
  }
  return [...out.values()].sort((x, y) => x.date.localeCompare(y.date) || (x.batch === y.batch ? 0 : x.batch === "morning" ? -1 : 1));
}

export const STAND_TONE: Record<OpdStandKind, "ok" | "warn" | "alert" | "info" | "quiet"> = { coming: "quiet", reached: "info", came: "ok", absent: "alert", leave: "info", moved: "quiet", cancelled: "quiet", open: "warn" };
/** The word, and the times or the new day under it. */
export function StandWord({ stand, short = false }: { stand: OpdStand; /** The word only. */ short?: boolean }) {
  return (
    <span className="flex min-w-0 flex-col">
      <Status tone={STAND_TONE[stand.kind]}>{stand.word}</Status>
      {stand.line && !short ? <span className="type-caption type-num text-muted-foreground">{stand.line}</span> : null}
    </span>
  );
}
