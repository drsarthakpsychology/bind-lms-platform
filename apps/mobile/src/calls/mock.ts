import type { RawRequest, RawResponse } from "@/api/client";
import type * as W from "@/api/contract";

/** Sample calls for mock builds and tests: the same answers as the server. */
const ok = (data: unknown): RawResponse => ({ status: 200, json: { ok: true, data } });
const fail = (status: number, code: string, message: string): RawResponse => ({ status, json: { ok: false, error: { code, message } } });
const MIN = 60_000;
type Rec = W.AdminCall & { clientId?: string };
const fresh = () => ({ ready: true, n: 0, list: [] as Rec[], setup: { minutes: 15, noticeHours: 3, daysAhead: 14, paused: false, hours: [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({ weekday, start: "16:00", end: "17:00" })), daysOff: [] } as W.CallSetup });
let s = fresh();
export const callsMockState = () => s;
export const resetCallsMock = () => void (s = fresh());

const day = (at: number) => new Date(at + 330 * MIN).toISOString().slice(0, 10);
function days(): W.CallDay[] {
  const out: W.CallDay[] = [];
  if (s.setup.paused) return out;
  // From tomorrow on: samples do not change with the hour of the day.
  for (let i = 1; i <= 7; i++) {
    const date = day(Date.now() + i * 86_400_000);
    if (s.setup.daysOff.includes(date)) continue;
    const times = s.setup.hours
      .filter((h) => h.weekday === new Date(`${date}T00:00:00Z`).getUTCDay())
      .flatMap((h) => {
        const mins = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
        return Array.from({ length: Math.floor((mins(h.end) - mins(h.start)) / s.setup.minutes) }, (_, k) => mins(h.start) + k * s.setup.minutes);
      })
      .map((m) => ({ startsAt: new Date(Date.parse(`${date}T00:00:00Z`) + (m - 330) * MIN).toISOString(), time: `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}` }))
      .filter((t) => !s.list.some((c) => c.status === "booked" && c.startsAt === t.startsAt));
    if (times.length) out.push({ date, times });
  }
  return out;
}
const own = ({ userId: _u, name: _n, roll: _r, note: _o, clientId: _c, ...c }: Rec): W.MyCall => c;

export function callsRoute(req: RawRequest, kind: string): RawResponse | null {
  const path = (req.path.split("?")[0] ?? "").replace(/\/+$/, "");
  const b = (req.body ?? {}) as Record<string, unknown> & W.CallBookBody & W.CallDecideBody;
  if (path.startsWith("/me/calls")) {
    const mine = s.list.filter((c) => c.userId === "me");
    const next = mine.find((c) => c.status === "booked") ?? null;
    if (req.method === "GET") return ok({ v: 1, ready: s.ready, open: s.ready && !s.setup.paused && s.setup.hours.length > 0, minutes: s.setup.minutes, noticeHours: s.setup.noticeHours, phone: "+91 98250 12345", days: next || !s.ready ? [] : days(), next: next && own(next), past: mine.filter((c) => c !== next).map(own) } satisfies W.MyCalls);
    if (req.method === "POST") {
      if (next) return fail(409, "conflict", "You can have one call booked at a time.");
      if (!days().some((d) => d.times.some((t) => t.startsAt === b.startsAt))) return fail(409, "conflict", "Someone just took that time. Pick another one.");
      const c: Rec = { id: `call-${++s.n}`, userId: "me", name: "Ananya Mehta", roll: "VSP-01", note: null, startsAt: b.startsAt, minutes: s.setup.minutes, topic: b.topic, reason: b.reason, phone: b.phone, status: "booked", cancelledBy: null, cancelReason: null, canCancel: true };
      s.list.push(c);
      return ok(own(c));
    }
    const c = mine.find((x) => path.endsWith(`/${x.id}`) && x.status === "booked");
    if (!c) return fail(409, "conflict", "This call can no longer be cancelled. Reload the page.");
    Object.assign(c, { status: "cancelled", cancelledBy: "student", canCancel: false });
    return ok({ message: "Your call is cancelled." });
  }
  if (!path.startsWith("/admin/calls")) return null;
  if (kind !== "admin" && (kind !== "viewadmin" || req.method !== "GET")) return fail(403, "forbidden", "Only a Super Admin can do this.");
  if (req.method === "GET") return ok({ v: 1, ready: s.ready, canWrite: kind === "admin", today: day(Date.now()), setup: s.setup, upcoming: s.list.filter((c) => c.status === "booked"), toMark: s.list.filter((c) => c.status === "over"), past: s.list.filter((c) => c.status !== "booked" && c.status !== "over") } satisfies W.AdminCalls);
  if (req.method === "PUT") {
    s.setup = req.body as W.CallSetup;
    return ok({ message: "Saved." });
  }
  const c = s.list.find((x) => x.id === b.id);
  if (!c) return fail(404, "not_found", "That call is no longer there. Reload the page.");
  const action = b.action;
  const text = b.text ?? "";
  if (action === "note") c.note = text || null;
  else if (action === "cancel") Object.assign(c, { status: "cancelled", cancelledBy: "admin", cancelReason: text, canCancel: false });
  else c.status = action === "undo" ? "over" : action;
  return ok({ message: action === "note" ? "Note saved. Only admins see it." : action === "cancel" ? "Cancelled. The student is told why." : action === "done" ? "Marked done." : action === "missed" ? "Marked as not picked up." : "Taken back." });
}
