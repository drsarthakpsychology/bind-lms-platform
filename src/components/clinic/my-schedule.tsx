"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MessageCircle, UsersRound } from "lucide-react";

import { Row, RowList } from "@/components/ds";

import { fieldClass, labelClass, quietButton, textButton } from "@/components/ds/parts";
import type { ClinicChatLinkBody, ClinicMyRound } from "@/lib/app-api/contract";
import { cn } from "@/lib/utils";
import { useOffIndia } from "./pref-form";
import type { Res } from "./result";
import { BATCH_LABEL, dayShort } from "./format";
import { NOT_IN_SCHEDULE, myOpdLine, teamWord } from "./round-format";

/**
 * After the OPD schedule is published: my team and time of day, my lead, my
 * teammates (names only), why I did not get my time of day, and the team's
 * group chat link (the lead adds it). My OPD days are listed by OpdPanel.
 */

export type ScheduleActions = { setChatLink: (body: ClinicChatLinkBody) => Promise<Res<ClinicMyRound>> };

export function MySchedule({ data, actions }: { data: ClinicMyRound; actions: ScheduleActions }) {
  const s = data.schedule;
  const off = useOffIndia();
  if (!data.ready || !s) return null;
  const t = s.team;
  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-section)]">
      <section aria-labelledby="opd-mine" className="flex min-w-0 flex-col gap-1 rounded-[var(--ds-radius)] border-[1.5px] border-[var(--ds-card-line)] p-4">
        <h2 id="opd-mine" className="type-h3">
          My OPD
        </h2>
        {t ? (
          <>
            <p className="type-body font-semibold [overflow-wrap:anywhere]">{myOpdLine(t, data.round?.times, off)}</p>
            <p className="type-small text-muted-foreground [overflow-wrap:anywhere]">{t.lead ? `Lead: ${t.lead.name ?? "Student"}` : "Your team has no lead yet."}</p>
          </>
        ) : (
          <p className="type-body">{NOT_IN_SCHEDULE}</p>
        )}
        {s.note ? <p className="pt-1 type-small [overflow-wrap:anywhere]">{s.note}</p> : null}
      </section>

      {t ? (
        <section aria-labelledby="opd-team-r" className="flex min-w-0 flex-col gap-2">
          <h2 id="opd-team-r" className="type-h3">
            My team
          </h2>
          <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
            {t.members.map((m) => (
              <li key={m.userId} className="flex min-h-11 min-w-0 items-center justify-between gap-4 py-2">
                <span className="min-w-0 type-body [overflow-wrap:anywhere]">{m.name ?? "Student"}</span>
                {m.lead ? <span className="type-small text-muted-foreground">Lead</span> : null}
              </li>
            ))}
          </ul>
          <Link href="/team" className={cn(textButton, "self-start")}>
            Call or message my team
          </Link>
        </section>
      ) : null}

      {t && t.iAmLead && t.memberDays ? (
        <section aria-labelledby="opd-team-days" className="flex min-w-0 flex-col gap-2">
          <h2 id="opd-team-days" className="type-h3">
            Your team&apos;s days
          </h2>
          <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
            {t.memberDays.map((m) => (
              <li key={m.userId} className="flex min-w-0 flex-col gap-1 py-2">
                <span className="min-w-0 type-body font-semibold [overflow-wrap:anywhere]">{m.name ?? "Student"}</span>
                <span className="min-w-0 type-small text-muted-foreground [overflow-wrap:anywhere]">
                  {m.days.length ? m.days.map((d) => `${dayShort(d.date)} (${BATCH_LABEL[d.batch]})`).join(", ") : "No days yet"}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {t ? <TeamChat link={t.chatLink} iAmLead={t.iAmLead} save={actions.setChatLink} cohortId={data.cohortId} /> : null}
    </div>
  );
}

function TeamChat({ link, iAmLead, save, cohortId }: { link: string | null; iAmLead: boolean; save: ScheduleActions["setChatLink"]; cohortId: string | null }) {
  const router = useRouter();
  const busy = React.useRef(false);
  const [editing, setEditing] = React.useState(false);
  const [value, setValue] = React.useState(link ?? "");
  const [pending, setPending] = React.useState(false);
  const [err, setErr] = React.useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    setErr(null);
    const v = value.trim();
    const r = await save({ link: v ? v : null, ...(cohortId ? { cohortId } : {}) }).catch(() => ({ ok: false as const, error: "Could not reach the server." }));
    busy.current = false;
    setPending(false);
    if (!r.ok) setErr(r.error);
    else {
      setEditing(false);
      router.refresh();
    }
  }

  // Only an https:// link is ever opened.
  const safe = link && /^https:\/\//i.test(link.trim()) ? link.trim() : null;
  const showField = iAmLead && (!link || editing);
  return (
    <section aria-labelledby="opd-chat" className="flex min-w-0 flex-col gap-2">
      <h2 id="opd-chat" className="type-h3">
        Talk about cases with your team
      </h2>
      {safe && !editing ? (
        <a href={safe} target="_blank" rel="noopener noreferrer" className={cn(quietButton, "sm:self-start")}>
          <MessageCircle aria-hidden /> Open team chat
        </a>
      ) : null}
      {link && iAmLead && !editing ? (
        <button type="button" className={cn(textButton, "self-start")} onClick={() => setEditing(true)}>
          Change the chat link
        </button>
      ) : null}
      {!safe && !iAmLead ? <p className="type-small text-muted-foreground">Your lead will add the team chat here.</p> : null}
      {showField ? (
        <form onSubmit={submit} className="flex min-w-0 flex-col gap-2">
          <label className="flex min-w-0 flex-col gap-1.5">
            <span className={labelClass}>Add your team&apos;s group chat link</span>
            <input type="url" inputMode="url" value={value} onChange={(e) => setValue(e.target.value)} maxLength={300} placeholder="https://" className={fieldClass} />
          </label>
          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={pending || (!value.trim() && !link)} className={quietButton}>
              {pending ? "Saving" : "Save"}
            </button>
            {editing ? (
              <button type="button" disabled={pending} onClick={() => { setEditing(false); setValue(link ?? ""); }} className={quietButton}>
                Cancel
              </button>
            ) : null}
          </div>
        </form>
      ) : null}
      {err ? (
        <p role="alert" className="type-small text-status-alert-fg">
          {err}
        </p>
      ) : null}
    </section>
  );
}

/** "Team Cortex. Next: Tue 5 Jan" for the Me screen row (null when there is no published team). */
export function opdTeamMeta(data: ClinicMyRound | null | undefined): string | null {
  const t = data?.ready ? data.schedule?.team : null;
  if (!t) return null;
  const next = data?.schedule?.days[0];
  return `${teamWord(t.name)}.${next ? ` Next: ${dayShort(next.date)}` : ""}`;
}

/**
 * Me: one row, "My OPD team", opening the OPD screen. Loads after the page
 * shows (the Me page does not wait for it); shows nothing before a schedule
 * is published, before rounds are switched on, or on any error.
 */
export function MyOpdTeamRow() {
  const [meta, setMeta] = React.useState<string | null>(null);
  React.useEffect(() => {
    let live = true;
    import("@/app/(dashboard)/_clinic/round-bridge")
      .then((m) => m.loadMyRound())
      .then((r) => {
        if (live && r.ok) setMeta(opdTeamMeta(r.data));
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, []);
  if (!meta) return null;
  return (
    <RowList>
      <Row href="/team" icon={<UsersRound />} title="My team" meta={meta} />
    </RowList>
  );
}
