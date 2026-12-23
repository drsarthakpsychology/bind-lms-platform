"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import type { Res } from "@/components/clinic/result";
import type { ClinicScheduleSync, ClinicTeamSchedule } from "@/lib/app-api/contract";
import { ListFinder } from "@/components/admin/list-finder";
import { matchesPerson } from "@/lib/admin/find";
import { cn } from "@/lib/utils";
import { Block, Empty, Notice, Rows, RowItem, Tag, btn } from "../../_v2/kit";
import { dayKeyLabel, scheduleSyncLine } from "./teams-logic";

const DAY_NOUN = { one: "day", many: "days" };

/* ----------------------------------------------------------- schedule */

export function TeamScheduleView({ data, update, canWrite }: { data: ClinicTeamSchedule; update: (body: { cohortId: string }) => Promise<Res<{ sync: ClinicScheduleSync }>>; canWrite: boolean }) {
  const router = useRouter();
  const busy = React.useRef(false);
  const [pending, setPending] = React.useState(false);
  const [msg, setMsg] = React.useState<{ tone: "ok" | "alert"; text: string } | null>(null);
  const [showAll, setShowAll] = React.useState(false);
  // Find a student: keep only the days that student comes on, with the name marked.
  const [who, setWho] = React.useState("");
  const slowWho = React.useDeferredValue(who);
  if (!data.ready) return <Notice>The team schedule is not switched on yet. It starts once the OPD teams database update is run.</Notice>;
  if (!data.teamsOn) return <Empty>No teams yet. Make teams first; the schedule then fills itself.</Empty>;

  async function run() {
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    setMsg(null);
    const r = await update({ cohortId: data.cohortId }).catch(() => ({ ok: false as const, error: "Could not reach the server. Check your internet, then try again." }));
    busy.current = false;
    setPending(false);
    if (!r.ok) setMsg({ tone: "alert", text: r.error });
    else {
      setMsg({ tone: "ok", text: scheduleSyncLine(r.data.sync) ?? "Up to date." });
      router.refresh();
    }
  }

  const waiting = data.pending.length + data.unplaced;
  const finding = slowWho.trim() !== "";
  const found = finding ? data.days.filter((d) => d.people.some((p) => matchesPerson({ name: p.name }, slowWho))) : data.days;
  const days = showAll || finding ? found : found.slice(0, 40);
  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-5)]">
      <div className="flex min-w-0 flex-col gap-2">
        <p className="type-small text-muted-foreground">
          Changes to teams and approved requests update the schedule by themselves. Days until {dayKeyLabel(data.freezeUntil)} stay as they are.
        </p>
        {waiting ? (
          <Notice>
            {data.pending.length ? `${data.pending.length} ${data.pending.length === 1 ? "student's" : "students'"} days would change. ` : ""}
            {data.unplaced ? `${data.unplaced} new ${data.unplaced === 1 ? "student goes" : "students go"} into a new team.` : ""}
          </Notice>
        ) : (
          <p className="type-small font-semibold">The schedule is up to date.</p>
        )}
        {canWrite ? (
          <button type="button" disabled={pending} onClick={run} className={cn(waiting ? btn.primary : btn.quiet, "self-start")}>
            {pending ? "Updating" : "Update schedule"}
          </button>
        ) : null}
        {msg ? (
          <p role={msg.tone === "alert" ? "alert" : "status"} className={cn("type-small", msg.tone === "alert" ? "text-status-alert-fg" : "text-muted-foreground")}>
            {msg.text}
          </p>
        ) : null}
      </div>

      {data.pending.length ? (
        <Block title="What would change" count={data.pending.length}>
          <Rows label="Changes">
            {data.pending.map((c) => (
              <RowItem key={c.userId}>
                <span className="type-small font-semibold [overflow-wrap:anywhere]">{c.name ?? "Student"}</span>
                {c.added.length ? <span className="type-small [overflow-wrap:anywhere]">Gets: {c.added.map(dayKeyLabel).join("; ")}</span> : null}
                {c.removed.length ? <span className="type-small text-muted-foreground [overflow-wrap:anywhere]">Loses: {c.removed.map(dayKeyLabel).join("; ")}</span> : null}
              </RowItem>
            ))}
          </Rows>
        </Block>
      ) : null}

      {data.overflow.length ? (
        <Notice>
          More people than seats on {data.overflow.length} {data.overflow.length === 1 ? "day" : "days"}: {data.overflow.slice(0, 6).map((o) => `${dayKeyLabel(`${o.date}|${o.batch}`)} (${o.people} for ${o.seats})`).join("; ")}
          {data.overflow.length > 6 ? "; and more" : ""}. Add seats in OPD settings or move someone.
        </Notice>
      ) : null}
      {data.short.length ? (
        <Notice>
          Fewer days than their team (not enough of their weekday): {data.short.map((s) => `${s.name ?? "Student"} (${s.missing} fewer)`).join(", ")}.
        </Notice>
      ) : null}

      <Block title="By day" count={finding ? undefined : data.days.length}>
        <ListFinder label="Find a student" query={who} onQuery={setWho} shown={found.length} total={data.days.length} noun={DAY_NOUN} narrowed={finding} onClear={() => setWho("")} sticky note={finding && found.length ? "Only the days this student comes on" : undefined} />
        {finding && !found.length ? (
          <Empty>
            No student with that name is on the schedule.{" "}
            <button type="button" onClick={() => setWho("")} className="font-semibold text-link underline-offset-4 outline-none hover:underline focus-visible:underline">
              Show every day
            </button>
          </Empty>
        ) : null}
        <Rows label="OPD days">
          {days.map((d) => {
            const over = d.people.length > d.seats;
            return (
              <RowItem key={`${d.date}|${d.batch}`}>
                <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <span className="type-small font-semibold">{dayKeyLabel(`${d.date}|${d.batch}`)}</span>
                  <span className="flex flex-wrap items-center gap-2">
                    {d.team ? <Tag>{d.team.name}</Tag> : <Tag tone="warn">No team</Tag>}
                    <span className={cn("type-small type-num", over ? "text-status-alert-fg" : "text-muted-foreground")}>
                      {d.people.length} of {d.seats} seats
                    </span>
                    {d.frozen ? <span className="type-caption text-muted-foreground">Fixed</span> : null}
                  </span>
                </div>
                {d.people.length ? (
                  <p className="type-small text-muted-foreground [overflow-wrap:anywhere]">
                    {d.people.map((p, i) => {
                      const words = p.extra ? `${p.name ?? "Student"} (extra${p.teamName ? `, ${p.teamName}` : ""})` : p.name ?? "Student";
                      const hit = finding && matchesPerson({ name: p.name }, slowWho);
                      return (
                        <React.Fragment key={p.userId}>
                          {i ? ", " : ""}
                          {hit ? <mark className="rounded bg-[color-mix(in_oklab,var(--link)_14%,transparent)] px-0.5 font-semibold text-foreground">{words}</mark> : words}
                        </React.Fragment>
                      );
                    })}
                  </p>
                ) : null}
              </RowItem>
            );
          })}
        </Rows>
        {!showAll && !finding && data.days.length > days.length ? (
          <button type="button" className={cn(btn.quiet, "self-start")} onClick={() => setShowAll(true)}>
            Show all {data.days.length} days
          </button>
        ) : null}
      </Block>
    </div>
  );
}
