"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { sayAnswer } from "@/components/forms/kit-form";
import { travelLine } from "@/components/clinic/travel-view";
import { dayLong } from "@/components/clinic/format";
import type { AdminTravel, AdminTravelItem, TravelPerson } from "@/lib/forms/travel";
import { btn, Empty, Status } from "../../_v2/kit";

type Link = (body: { cohortId: string; userIds: string[] }) => Promise<{ ok: true } | { ok: false; error: string }>;

const who = (p: TravelPerson) => [p.name ?? "A student", p.roll].filter(Boolean).join(", ");
const names = (l: readonly TravelPerson[]) => l.map((p) => p.name ?? p.roll ?? "A student").join(" and ");

/**
 * One list by day, held up today first. The written partner is compared with
 * the travel partners the planner uses; "Keep them together" links them there.
 */
export function TravelList({ data, link }: { data: AdminTravel; link: Link }) {
  const router = useRouter();
  const [busy, setBusy] = React.useState<string | null>(null);
  const days = [...new Set(data.items.map((i) => i.date))].sort();
  if (!data.items.length) return <Empty>Nobody has sent travel details yet. Students fill them in under OPD, Travel.</Empty>;

  async function keep(i: AdminTravelItem) {
    setBusy(`${i.person.userId}${i.date}`);
    const r = await link({ cohortId: data.cohortId!, userIds: [i.person.userId, ...i.match.map((m) => m.userId)] }).catch(() => ({ ok: false as const, error: "Could not save. Check your connection and try again." }));
    setBusy(null);
    if (!r.ok) return void toast.error(r.error);
    toast.success("Linked. The planner keeps them on the same days when it can.");
    router.refresh();
  }

  return (
    <div className="space-y-8">
      {days.map((d) => {
        const items = data.items.filter((i) => i.date === d);
        const guests = items.reduce((n, i) => n + i.guests, 0);
        return (
          <section key={d} aria-label={dayLong(d)}>
            <h2 className="type-h2">{d === data.today ? `Today, ${dayLong(d)}` : dayLong(d)}</h2>
            {guests ? <p className="type-small text-muted-foreground">{guests} {guests === 1 ? "guest" : "guests"} coming</p> : null}
            <ul className="mt-3 divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
              {items.map((i) => (
                <li key={i.person.userId} className="min-w-0 space-y-1.5 py-3 [overflow-wrap:anywhere]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="type-body font-semibold">{who(i.person)}</p>
                    {i.held ? <Status tone="alert">Reaching {sayAnswer({ type: "time" }, i.held.newTime)}</Status> : null}
                  </div>
                  {i.held ? <p className="type-small font-semibold">Held up: {i.held.reason}.{i.held.note ? ` ${i.held.note}` : ""}</p> : null}
                  {i.filled ? <p className="type-small">{travelLine(i)}</p> : null}
                  {i.note ? <p className="type-small text-muted-foreground">{i.note}</p> : null}
                  {i.linked.length ? <p className="type-small text-muted-foreground">Planned with {names(i.linked)}</p> : null}
                  {i.match.length ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="type-small">Not planned with {names(i.match)} yet.</p>
                      {data.canWrite ? (
                        <button type="button" className={btn.quiet} disabled={busy !== null} onClick={() => void keep(i)}>
                          {busy === `${i.person.userId}${i.date}` ? "Linking…" : "Keep them together"}
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
