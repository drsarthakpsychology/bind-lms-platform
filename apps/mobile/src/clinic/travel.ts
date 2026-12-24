import { queryOptions, useQuery } from "@tanstack/react-query";

import { api } from "@/auth";
import type { AdminTravel, AdminTravelItem, HeldUpBody, MyTravel, TravelBody, TravelItem, TravelPerson } from "@/forms/travel";
import { cohortStore } from "./api";

/** Travel to an OPD day or event: the server's answers, read so a missing field never breaks a screen. */
const rec = (v: unknown): Record<string, unknown> => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const list = (v: unknown): Record<string, unknown>[] => (Array.isArray(v) ? v.map(rec) : []);
const str = (v: unknown): string | null => (typeof v === "string" && v ? v : null);

function item(r: Record<string, unknown>): TravelItem {
  const h = rec(r.held);
  return {
    date: str(r.date) ?? "",
    partner: str(r.partner),
    returnOn: str(r.returnOn),
    returnTime: str(r.returnTime),
    guests: typeof r.guests === "number" ? r.guests : 0,
    note: str(r.note),
    filled: r.filled === true,
    held: str(h.reason) && str(h.newTime) ? { reason: str(h.reason)!, newTime: str(h.newTime)!, note: str(h.note), at: str(h.at) ?? "" } : null,
  };
}
const person = (r: Record<string, unknown>): TravelPerson => ({ userId: str(r.userId) ?? "", name: str(r.name), roll: str(r.roll) });

export function readMyTravel(v: unknown): MyTravel {
  const r = rec(v);
  const linked = Array.isArray(r.linked) ? r.linked.filter((x): x is string => typeof x === "string" && !!x) : [];
  const partners = Object.entries(rec(r.partners)).map(([d, n]) => [d, Array.isArray(n) ? n.filter((x): x is string => typeof x === "string") : []] as const);
  return { ready: r.ready !== false, today: str(r.today) ?? "", days: list(r.days).flatMap((d) => (str(d.date) ? [{ date: str(d.date)!, title: str(d.title) ?? "" }] : [])), items: list(r.items).map(item), ...(linked.length ? { linked } : {}), ...(r.last ? { last: item(rec(r.last)) } : {}), ...(partners.length ? { partners: Object.fromEntries(partners) } : {}) };
}
export function readAdminTravel(v: unknown): AdminTravel {
  const r = rec(v);
  return {
    cohorts: list(r.cohorts).map((c) => ({ id: str(c.id) ?? "", name: str(c.name) ?? "" })),
    cohortId: str(r.cohortId),
    ready: r.ready !== false,
    canWrite: r.canWrite === true,
    today: str(r.today) ?? "",
    items: list(r.items).map((i): AdminTravelItem => ({ ...item(i), person: person(rec(i.person)), linked: list(i.linked).map(person), match: list(i.match).map(person) })),
  };
}

export const travelKey = ["clinic", "travel"] as const;
export const useMyTravel = () => useQuery(queryOptions({ queryKey: travelKey, queryFn: async () => readMyTravel(await api.get<unknown>("/clinic/travel")) }));
export const travelCalls = {
  save: async (b: TravelBody) => readMyTravel(await api.post<unknown>("/clinic/travel", b)),
  heldUp: async (b: HeldUpBody) => readMyTravel(await api.post<unknown>("/clinic/travel/held-up", b)),
};
export const useAdminTravel = () => {
  const cohort = cohortStore.use((s) => s.id) ?? undefined;
  return useQuery({ queryKey: ["admin", "clinic", "travel", cohort ?? ""], queryFn: async () => readAdminTravel(await api.get<unknown>("/clinic/admin/travel", { query: { cohort } })) });
};
