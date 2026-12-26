import type { ClinicBatch, ClinicPlaceBoard, ClinicPlacePerson, ClinicPlaceSession, ClinicPlaceWarning } from "@/lib/app-api/contract";

/**
 * Putting a student on an open OPD day by hand (owner, 23 Dec 2026): what stops it and what only
 * warns. Pure, and the same file on the website, in the app (apps/mobile/src/clinic/place.ts) and
 * on the server, so all three say the same. The server checks everything again when it saves.
 */
export type PlaceFilter = { time: "any" | ClinicBatch; behind: boolean; free: boolean };
export const NO_FILTER: PlaceFilter = { time: "any", behind: false, free: false };
export type PlaceWarn = { code: ClinicPlaceWarning; userId: string; text: string; /** The partner who can be added too. */ add?: string };

export const nameOfPerson = (p: { name: string | null } | undefined) => p?.name ?? "A student";
export const sessionAt = (b: Pick<ClinicPlaceBoard, "sessions">, date: string, batch: ClinicBatch): ClinicPlaceSession | null => b.sessions.find((s) => s.date === date && s.batch === batch) ?? null;
/** Students a session aims for, and the most that ever come (owner, 23 Dec 2026). */
export const AIM = 3;
export const MOST = 4;
/** Places left: never past the seats, and never past 4 students (`most`: he set another number for that session). */
export const freeSeats = (s: Pick<ClinicPlaceSession, "seats" | "people"> | null, most = MOST) => (s ? Math.max(0, Math.min(s.seats, most) - s.people.length) : 0);

/** Why this student cannot come that day at all, or null. */
export function dayStop(p: ClinicPlacePerson, date: string): string | null {
  const there = p.days.find((d) => d.date === date);
  if (there) return `Already comes this day, in the ${there.batch}`;
  if (p.away.includes(date)) return "Away or on leave this day";
  if (p.joinedOn && date < p.joinedOn) return "Joins after this day";
  return null;
}

/** Why these students cannot be put in that session, or null. */
export function placeStop(b: ClinicPlaceBoard, userIds: readonly string[], date: string, batch: ClinicBatch, most = MOST): string | null {
  const s = sessionAt(b, date, batch);
  if (!s) return `There is no OPD in the ${batch} that day.`;
  const free = freeSeats(s, most);
  if (userIds.length > free) return free ? `Only ${free} ${free === 1 ? "place is" : "places are"} free. You picked ${userIds.length}.` : "This session is full.";
  for (const u of userIds) {
    const p = b.people.find((x) => x.userId === u);
    if (!p) return "That student is not in this batch.";
    const stop = dayStop(p, date);
    if (stop) return `${nameOfPerson(p)}: ${stop.charAt(0).toLowerCase()}${stop.slice(1)}.`;
  }
  return null;
}

/** What the admin should know first, and can say yes to. */
export function placeWarnings(b: ClinicPlaceBoard, userIds: readonly string[], date: string, batch: ClinicBatch): PlaceWarn[] {
  const out: PlaceWarn[] = [];
  const by = new Map(b.people.map((p) => [p.userId, p]));
  const n = (sessionAt(b, date, batch)?.people.length ?? 0) + userIds.length;
  if (userIds.length && n > AIM) out.push({ code: "fourth", userId: userIds[0]!, text: `That makes ${n} students. ${AIM} is the usual number, ${MOST} the most.` });
  for (const u of userIds) {
    const p = by.get(u);
    if (!p) continue;
    const name = nameOfPerson(p);
    if (!p.onList) out.push({ code: "list", userId: u, text: `${name} is not on the OPD list.` });
    if ((p.timePref === "morning" || p.timePref === "evening") && p.timePref !== batch) out.push({ code: "time", userId: u, text: `${name} asked for the ${p.timePref}. This is the ${batch}.` });
    for (const m of p.partners) {
      const mate = by.get(m);
      if (!mate || userIds.includes(m) || mate.days.some((d) => d.date === date && d.batch === batch)) continue;
      const stop = dayStop(mate, date);
      out.push({ code: "partner", userId: u, text: `${name} travels with ${nameOfPerson(mate)}, who ${stop ? `cannot come: ${stop.charAt(0).toLowerCase()}${stop.slice(1)}` : "is not picked"}.`, ...(stop ? {} : { add: m }) });
    }
  }
  return out;
}

/** One OPD session with who comes, past or coming. */
export type SeatDay = { date: string; batch: ClinicBatch; people: { userId: string; name: string | null }[] };
/** Days that are over (and sessions that have started) from the live plan; everything still open from the board, when there is one. */
export function allDays(live: readonly SeatDay[], b: Pick<ClinicPlaceBoard, "sessions"> | null, today: string): SeatDay[] {
  const open = b?.sessions ?? [];
  const over = live.filter((s) => !b || (s.date <= today && !open.some((o) => o.date === s.date && o.batch === s.batch)));
  return [...over, ...open].sort((x, y) => (x.date < y.date ? -1 : x.date > y.date ? 1 : x.batch === y.batch ? 0 : x.batch === "morning" ? -1 : 1));
}
/** Monday to Saturday of this week; on a Sunday, the week that starts tomorrow. */
export function weekDates(today: string): string[] {
  const t = Date.parse(`${today}T00:00:00Z`);
  const from = Date.parse(`${mondayOf(new Date(t + (new Date(t).getUTCDay() === 0 ? DAY : 0)).toISOString().slice(0, 10))}T00:00:00Z`);
  return Array.from({ length: 6 }, (_, i) => new Date(from + i * DAY).toISOString().slice(0, 10));
}
/** What a tap on a session opens: the session page (who came, case PDFs) for a past or running day, the add page for a coming one. */
export const opensSession = (s: SeatDay, today: string) => s.date < today || (s.date === today && s.people.length > 0);

const DAY = 86_400_000;
/** Monday of the week a date is in. */
export function mondayOf(date: string): string {
  const t = Date.parse(`${date}T00:00:00Z`);
  return new Date(t - ((new Date(t).getUTCDay() + 6) % 7) * DAY).toISOString().slice(0, 10);
}
export const comesThatWeek = (p: ClinicPlacePerson, date: string) => p.days.some((d) => mondayOf(d.date) === mondayOf(date));

/** The list to pick from: matches first, students who cannot come that day last. */
export function pickList(b: ClinicPlaceBoard, date: string, q: string, f: PlaceFilter): ClinicPlacePerson[] {
  const words = q.trim().toLowerCase();
  return b.people
    .filter((p) => !words || `${p.name ?? ""} ${p.roll ?? ""}`.toLowerCase().includes(words))
    .filter((p) => f.time === "any" || p.timePref === f.time || p.timePref === "either")
    .filter((p) => (!f.behind || p.behind) && (!f.free || !comesThatWeek(p, date)))
    .sort((x, y) => Number(Boolean(dayStop(x, date))) - Number(Boolean(dayStop(y, date))) || Number(y.onList) - Number(x.onList) || (x.name ?? "").localeCompare(y.name ?? ""));
}

export const visitsSoFar = (p: ClinicPlacePerson, from: string) => p.days.filter((d) => d.date < from).length;
export const nextDayOf = (p: ClinicPlacePerson, from: string): string | null => p.days.find((d) => d.date >= from)?.date ?? null;

/**
 * What the visit is, chosen for him: extra when the student is behind on cases or has no coming
 * day, else instead of their next day (the same day for travel partners). `chosen` holds what he
 * changed: a date to give up, or "extra".
 */
export function insteadOf(b: ClinicPlaceBoard, userIds: readonly string[], chosen: Readonly<Record<string, string>> = {}): Record<string, string> {
  const out: Record<string, string> = {};
  for (const u of userIds) {
    const p = b.people.find((x) => x.userId === u);
    if (!p || chosen[u] === "extra") continue;
    const mate = p.partners.map((m) => out[m]).find((d) => d && p.movable.includes(d));
    if (chosen[u] && p.movable.includes(chosen[u]!)) out[u] = chosen[u]!;
    else if (!p.behind && p.movable.length) out[u] = mate ?? p.movable[0]!;
  }
  return out;
}
