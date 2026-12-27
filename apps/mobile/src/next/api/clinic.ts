import { useQuery } from "@tanstack/react-query";

import { arr, bool, num, obj, str, strOr } from "@/admin/safe";
import type * as W from "@/api/contract";
import type { PartnerAnswer, PartnerAnswerResult } from "@/api/contract-day";
import { newWriteKey } from "@/api/client";
import { queueWrite } from "@/api/queued";
import { api } from "@/auth";
import { orNotYet } from "./day";

/**
 * The parts of the student's Clinic that today's app does not have: extra OPD days, answering the partner question and
 * asks that wait without internet. Reflections and the partner question itself are read with ./day.ts (the server's
 * own shapes in src/api/contract-day.ts), one read for every page.
 */
export type ExtraDays = { ready: boolean; list: { id: string; title: string; note: string | null; wanted: boolean; accepted: boolean; slots: { date: string; batch: W.ClinicBatch; free: number }[]; mine: string[] }[] };

const enc = encodeURIComponent;
/** The start of these keys is what `connections.ts` fetches again after an action. */
export const nextClinicKeys = { extras: ["clinic", "opd", "extras"] as const };

export function readExtras(v: unknown): ExtraDays {
  const r = obj(v);
  return {
    ready: bool(r.ready),
    list: arr(r.opportunities).map(obj).filter((x) => str(x.id) && x.status !== "closed" && x.status !== "draft").map((x) => ({
      id: str(x.id),
      title: str(x.title, "Extra OPD day"),
      note: strOr(x.note),
      wanted: !!strOr(x.myInterest) && x.myInterest !== "declined" && x.myInterest !== "withdrawn",
      accepted: x.myInterest === "accepted",
      slots: arr(x.slots).map(obj).filter((s) => str(s.date)).map((s) => ({ date: str(s.date), batch: s.batch === "evening" ? ("evening" as const) : ("morning" as const), free: Math.max(0, num(s.capacity) - num(s.used)) })),
      mine: arr(x.myDays).map((d) => str(obj(d).date)).filter(Boolean),
    })),
  };
}

export const useExtraDays = () => useQuery({ queryKey: nextClinicKeys.extras, queryFn: () => orNotYet(() => api.get<unknown>("/clinic/opd/extras"), readExtras) });

/** A short name of one form, the same on every try, so it counts once. */
export const askId = (): string => newWriteKey().replace(/[^A-Za-z0-9_-]/g, "").slice(0, 40).padEnd(10, "0");

/** Everything asked from Kavya goes through the queue: without internet it waits on the phone and is sent by itself. */
export const clinicSends = {
  leave: (body: W.ClinicLeaveBody) => queueWrite({ method: "POST", path: "/clinic/leave", body, scope: "clinic-asks" }),
  early: (body: W.ClinicEarlyLeaveBody) => queueWrite({ method: "POST", path: "/clinic/leave/early", body, scope: "clinic-asks" }),
  online: (body: W.ClinicOnlineRequestBody) => queueWrite({ method: "POST", path: "/clinic/online", body, scope: "clinic-asks" }),
  answerPartner: (id: string, answer: PartnerAnswer) => api.post<Partial<PartnerAnswerResult> | null>(`/clinic/opd/partner-asks/${enc(id)}`, { answer }),
  wantExtra: (id: string, interested: boolean) => api.put<unknown>(`/clinic/opd/extras/${enc(id)}/interest`, { interested } satisfies W.ClinicMyOpdExtraInterestBody),
};
