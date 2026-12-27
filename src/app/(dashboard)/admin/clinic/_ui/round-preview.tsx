"use client";

import Link from "next/link";
import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { BATCH_LABEL, dayShort } from "@/components/clinic/format";
import type { Res } from "@/components/clinic/result";
import { dayMonth, teamWord } from "@/components/clinic/round-format";
import type {
  ClinicBatch,
  ClinicMakeupOption,
  ClinicRoundAdmin,
  ClinicRoundLiveEdit,
  ClinicRoundMakeBody,
  ClinicRoundPreview,
  ClinicRoundPreviewEdit,
  ClinicRoundPublishBody,
  ClinicRoundPublishResult,
} from "@/lib/app-api/contract";
import { cn } from "@/lib/utils";
import { Block, Empty, Notice, Rows, RowItem, Tag, btn, control, table } from "../../_v2/kit";
import { Confirm, Msg, useAct } from "./round";
import { addDays, localDate } from "@/lib/clinic/time";
import { ONE_TEAM_LINE, REASON_WORD, fairnessLines, publishAsk, publishedLine, ruleLine, shuffleAsk, swapLine } from "./round-logic";

/**
 * OPD schedule, steps 4 and 5 (admin): the preview with its fairness numbers,
 * hand changes, a new shuffle, Start over and Publish; then the published
 * schedule with changes that tell only the students they touch. View-only
 * admins see the same views with no buttons.
 */

export type VisitChoices = { dates: { date: string; options: ClinicMakeupOption[] }[] };

export type PreviewActions = {
  edit: (id: string, body: ClinicRoundPreviewEdit) => Promise<Res<ClinicRoundPreview>>;
  make: (id: string, body: ClinicRoundMakeBody) => Promise<Res<ClinicRoundPreview>>;
  publish: (id: string, body: ClinicRoundPublishBody) => Promise<Res<ClinicRoundPublishResult>>;
  live: (id: string, body: ClinicRoundLiveEdit) => Promise<Res<ClinicRoundPreview>>;
  visitChoices: (roundId: string, userId: string) => Promise<Res<VisitChoices>>;
};

type Team = ClinicRoundPreview["teams"][number];
type Member = Team["members"][number];

/** A change by hand can say one more thing, such as a travel partner who moved along. The row it came from is gone by then, so it shows over the page. */
function tellAfter(actions: PreviewActions): PreviewActions {
  const say = async (call: Promise<Res<ClinicRoundPreview>>) => {
    const r = await call;
    if (r.ok && r.data.told) toast(r.data.told, { duration: 12_000 });
    return r;
  };
  return { ...actions, edit: (id, body) => say(actions.edit(id, body)), live: (id, body) => say(actions.live(id, body)) };
}

export function RoundPreview({
  admin,
  preview,
  actions: plainActions,
  canWrite,
  publishedHref,
}: {
  admin: ClinicRoundAdmin;
  preview: ClinicRoundPreview;
  actions: PreviewActions;
  canWrite: boolean;
  publishedHref: string;
}) {
  const router = useRouter();
  const actions = React.useMemo(() => tellAfter(plainActions), [plainActions]);
  const [view, setView] = React.useState<"team" | "day">("team");
  const [ask, setAsk] = React.useState<null | "shuffle" | "discard" | "publish">(null);
  const until = React.useRef<string | null>(null);
  const [tell, setTell] = React.useState(true);
  const { pending, msg, act } = useAct();
  const live = preview.status === "published";
  const draft = preview.status === "draft" || preview.status === "publishing";
  if (!preview.made) return <Empty>No schedule made yet. Make it in step 3.</Empty>;

  const people = preview.teams.reduce((n, t) => n + t.members.length, 0);
  const nameOf = new Map(preview.teams.flatMap((t) => t.members.map((m) => [m.userId, m.name ?? "Student"] as const)));
  const lines = preview.stats ? fairnessLines(preview.stats, { people, visitsEach: preview.visitsEach, casesPerVisit: admin.defaults.casesPerVisit, names: (u) => nameOf.get(u) ?? "Student" }) : [];
  const rule = ruleLine(preview.rule);
  if (rule) lines.push(rule);
  const hard = preview.problems.filter((p) => p.hard);
  const warn = preview.problems.filter((p) => !p.hard);
  const shuffle = shuffleAsk(preview);
  const r = admin.round;

  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-5)]">
      {preview.stale.length ? (
        <Notice>
          <span>
            Things changed since this preview: {preview.stale.join(" ")} Make it again or fix them below.
          </span>
        </Notice>
      ) : null}
      {hard.length ? (
        <Notice tone="alert">
          <span>
            Fix these before you publish: {hard.map((p) => p.text).join(" ")}
          </span>
        </Notice>
      ) : null}
      {warn.length ? (
        <Notice>
          <span>{warn.map((p) => p.text).join(" ")}</span>
        </Notice>
      ) : null}
      {preview.noSession.length ? (
        <Notice>
          <span>
            {preview.noSession.length} OPD {preview.noSession.length === 1 ? "date has" : "dates have"} no session in the timetable yet. You can mark who came once there is one.
          </span>
        </Notice>
      ) : null}

      {live && canWrite ? (
        <Link href={`/admin/clinic/opd-day?cohort=${admin.cohortId}`} className={cn(btn.primary, "self-start")}>
          Put a student on a day
        </Link>
      ) : null}
      {live && canWrite ? <GiveDaysAgain preview={preview} live={actions.live} /> : null}

      {lines.length ? (
        <Block title={live ? "How it came out" : "How fair it is"}>
          <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
            {lines.map((l) => (
              <li key={l.key} className="flex min-w-0 flex-col gap-0.5 py-2.5">
                <span className={cn("type-small font-semibold type-num [overflow-wrap:anywhere]", l.alert && "text-status-alert-fg")}>{l.text}</span>
                {l.sub ? <span className="type-small text-muted-foreground [overflow-wrap:anywhere]">{l.sub}</span> : null}
              </li>
            ))}
          </ul>
          {preview.edits ? <p className="type-caption text-muted-foreground type-num">{preview.edits} {preview.edits === 1 ? "change" : "changes"} made by hand.</p> : null}
        </Block>
      ) : null}

      {canWrite && draft ? (
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <button type="button" disabled={pending !== null || hard.length > 0} className={btn.primary} onClick={() => setAsk("publish")}>
              Publish
            </button>
            <button type="button" disabled={pending !== null} className={btn.quiet} onClick={() => setAsk("shuffle")}>
              {pending === "shuffle" ? "Shuffling" : "Shuffle teams again"}
            </button>
            <button type="button" disabled={pending !== null} className={btn.ghost} onClick={() => setAsk("discard")}>
              Start over
            </button>
          </div>
          {hard.length ? (
            <p className="type-small text-muted-foreground" data-testid="publish-why">
              Publish is off until the problems above are fixed.
            </p>
          ) : null}
          {ask === "shuffle" && shuffle.moved ? (
            <div role="group" aria-label="Confirm" className="flex min-w-0 flex-col gap-2 border-y border-[var(--ds-hairline)] py-3">
              <p className="type-small font-semibold [overflow-wrap:anywhere]">{shuffle.title}</p>
              {shuffle.body ? <p className="type-small text-muted-foreground">{shuffle.body}</p> : null}
              <span className="flex flex-wrap gap-2">
                <button type="button" disabled={pending !== null} className={btn.ink} onClick={() => void act("shuffle", () => actions.make(preview.roundId, { reroll: true, keepHandMoves: true }), () => "Shuffled again. Your moves are kept.").then((ok) => ok && setAsk(null))}>
                  Keep my moves
                </button>
                <button type="button" disabled={pending !== null} className={btn.quiet} onClick={() => void act("shuffle", () => actions.make(preview.roundId, { reroll: true, keepHandMoves: false }), () => "Shuffled again.").then((ok) => ok && setAsk(null))}>
                  Start fresh
                </button>
                <button type="button" disabled={pending !== null} className={btn.ghost} onClick={() => setAsk(null)}>
                  Back
                </button>
              </span>
            </div>
          ) : null}
          {ask === "shuffle" && !shuffle.moved ? (
            <Confirm title={shuffle.title} body={shuffle.body ?? undefined} yes="Shuffle teams again" pending={pending !== null} onBack={() => setAsk(null)} onYes={() => void act("shuffle", () => actions.make(preview.roundId, { reroll: true }), () => "Shuffled again.").then((ok) => ok && setAsk(null))} />
          ) : null}
          {ask === "discard" ? (
            <Confirm title="Start over?" body="The draft is thrown away. Answers and leads are kept." yes="Start over" danger pending={pending !== null} onBack={() => setAsk(null)} onYes={() => void act("discard", () => actions.edit(preview.roundId, { action: "discard" }), () => "The draft is gone. Make the schedule again.").then((ok) => ok && setAsk(null))} />
          ) : null}
          {ask === "publish" && r ? (
            <Confirm
              title={publishAsk({ start: r.startDate, end: r.endDate, students: people, tell })}
              body="Live teams and OPD days from today on are replaced. Days already done or with cases logged stay."
              yes="Publish"
              pending={pending !== null}
              onBack={() => setAsk(null)}
              onYes={() =>
                void act(
                  "publish",
                  () => actions.publish(preview.roundId, { notify: tell, holdNotices: true }),
                  (d) => {
                    until.current = d.undoUntil ?? null;
                    return publishedLine(d);
                  },
                  false,
                ).then((ok) => {
                  if (ok) {
                    setAsk(null);
                    // One-tap Undo on the Published view for a few minutes.
                    router.push(until.current ? `${publishedHref}&undo=${encodeURIComponent(until.current)}` : publishedHref);
                    router.refresh();
                  }
                })
              }
            >
              <label className="flex min-h-11 items-center gap-3 lg:pointer-fine:min-h-9">
                <input type="checkbox" checked={tell} onChange={(e) => setTell(e.target.checked)} className="size-5 accent-[var(--link)]" />
                <span className="type-small">Tell students</span>
              </label>
            </Confirm>
          ) : null}
        </div>
      ) : null}
      <Msg msg={msg} />

      <div role="group" aria-label="View" className="flex gap-1">
        {(["team", "day"] as const).map((v) => (
          <button key={v} type="button" aria-pressed={view === v} className={cn(btn.ghost, view === v && "bg-[var(--ds-tint)]")} onClick={() => setView(v)}>
            {v === "team" ? "By team" : "By day"}
          </button>
        ))}
      </div>

      {view === "team" ? (
        <div className="flex min-w-0 flex-col gap-[var(--ds-5)]">
          {(["morning", "evening"] as const).map((b) => {
            const teams = preview.teams.filter((t) => t.batch === b);
            if (!teams.length) return null;
            return (
              <Block key={b} title={BATCH_LABEL[b]} count={`${teams.length} ${teams.length === 1 ? "team" : "teams"}`}>
                <Rows label={`${BATCH_LABEL[b]} teams`}>
                  {teams.map((t) => (
                    <TeamBlock key={t.key} team={t} preview={preview} actions={actions} canWrite={canWrite && (draft || live)} live={live} />
                  ))}
                </Rows>
              </Block>
            );
          })}
        </div>
      ) : (
        <ByDay preview={preview} />
      )}

      {live && preview.notInSchedule?.length ? <NotInSchedule preview={preview} add={actions.live} canWrite={canWrite} /> : null}
    </div>
  );
}

/** What the press did, from the server's answer. */
export function regiveLine(r: ClinicRoundPreview["regive"], tell: boolean): string {
  if (r && !r.changed && !r.notified) return "The days came out the same, so nobody was told.";
  return (r ? r.notified > 0 : tell) ? "Days given again. Each student is told once." : "Days given again. Nobody was told.";
}

/**
 * Published: "Give days again, same teams" (owner, 21 and 23 Dec 2026). Teams, leads and members
 * stay. Days up to the "Keep days up to" date stay and count; later days are worked out again, one
 * team per session unless that is turned off. Students are told once.
 */
export function GiveDaysAgain({ preview, live }: { preview: ClinicRoundPreview; live: PreviewActions["live"] }) {
  const [today] = React.useState(() => localDate(Date.now()));
  const noDays = preview.made && preview.days.length === 0;
  const last = preview.days.at(-1)?.date;
  const [open, setOpen] = React.useState(false);
  const [keep, setKeep] = React.useState(today);
  const [oneTeam, setOneTeam] = React.useState(true);
  const [seats, setSeats] = React.useState(() => Math.max(1, ...preview.days.map((d) => d.seats)));
  const [tell, setTell] = React.useState(true);
  const { pending, msg, act } = useAct();
  const until = keep && keep > today ? keep : today;
  // First the server works it out and shows who changes on the first days; only then can it be confirmed.
  const [found, setFound] = React.useState<NonNullable<ClinicRoundPreview["regive"]> | null>(null);
  const body = { action: "regive" as const, keepUntil: until, oneTeam, ...(oneTeam ? {} : { seats }), notify: tell };
  const change = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setFound(null);
  };
  return (
    <div className="flex min-w-0 flex-col gap-2" data-testid="give-days">
      {!open ? (
        <span className="flex flex-wrap gap-2">
          <button type="button" className={noDays ? btn.primary : btn.quiet} onClick={() => setOpen(true)}>
            Give days again, same teams
          </button>
        </span>
      ) : (
        <Confirm
          title="Give the OPD days again?"
          body={`Teams, leads and members stay as they are. Days up to ${dayShort(until)} stay and count. Days from ${dayShort(addDays(until, 1))} are worked out again.`}
          yes={!found ? "See who changes first" : found.changed ? (tell ? "Give these days and tell students" : "Give these days") : "Save, nothing changes"}
          pending={pending !== null}
          onBack={() => (found ? setFound(null) : setOpen(false))}
          onYes={() =>
            found
              ? void act("regive", () => live(preview.roundId, body), (d) => regiveLine(d.regive, tell)).then((ok) => {
                  if (!ok) return;
                  setFound(null);
                  setOpen(false);
                })
              : void act("check", () => live(preview.roundId, { ...body, check: true }), (d) => {
                  setFound(d.regive ?? { changed: true, notified: 0 });
                  return null;
                }, false)
          }
        >
          <label className="flex min-h-11 flex-wrap items-center gap-3 lg:pointer-fine:min-h-9">
            <span className="type-small">Keep days up to</span>
            <input type="date" value={keep} min={today} max={last && last > today ? last : undefined} onChange={(e) => change(setKeep)(e.target.value)} className={cn(control, "w-44")} />
          </label>
          <label className="flex min-h-11 items-start gap-3 py-1">
            <input type="checkbox" checked={oneTeam} onChange={(e) => change(setOneTeam)(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-[var(--link)]" />
            <span className="flex min-w-0 flex-col">
              <span className="type-small">One team per session</span>
              <span className="type-small text-muted-foreground">{ONE_TEAM_LINE}</span>
            </span>
          </label>
          {!oneTeam ? (
            <label className="flex min-h-11 items-center gap-3 lg:pointer-fine:min-h-9">
              <span className="type-small">Seats per session</span>
              <input type="number" min={1} max={200} value={seats} onChange={(e) => change(setSeats)(Math.max(1, Number(e.target.value) || 1))} className={cn(control, "w-24")} aria-label="Seats per session" />
            </label>
          ) : null}
          <label className="flex min-h-11 items-center gap-3 lg:pointer-fine:min-h-9">
            <input type="checkbox" checked={tell} onChange={(e) => setTell(e.target.checked)} className="size-5 accent-[var(--link)]" />
            <span className="type-small">Tell students (one notice and one email each)</span>
          </label>
          {found ? <SoonList found={found} /> : null}
        </Confirm>
      )}
      <Msg msg={msg} />
    </div>
  );
}

const SOON_WORD = { new: "Comes, new", same: "Comes, as before", off: "Does not come any more" } as const;

/** Before "Give days again" is confirmed: who comes and who no longer comes on the first days, each with a call link. */
function SoonList({ found }: { found: NonNullable<ClinicRoundPreview["regive"]> }) {
  if (!found.soon) return null;
  return (
    <div className="flex min-w-0 flex-col gap-3 border-t border-[var(--ds-hairline)] pt-3" data-testid="regive-soon">
      <p className="type-small font-semibold">{found.changed ? "The first days. Call these students if you can." : "The days come out the same."}</p>
      {found.soon.map((d) => (
        <div key={`${d.date}|${d.batch}`} className="flex min-w-0 flex-col gap-1">
          <span className="type-small font-semibold">
            {dayShort(d.date)}, {d.batch}
          </span>
          <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)]">
            {d.people.map((p) => (
              <li key={p.userId} className="flex min-h-11 min-w-0 flex-wrap items-center justify-between gap-x-3 type-small">
                <span className="min-w-0 [overflow-wrap:anywhere]">
                  {p.name ?? "Student"}. <span className={p.state === "off" ? "font-semibold text-status-alert-fg" : "text-muted-foreground"}>{SOON_WORD[p.state]}</span>
                </span>
                {p.phone ? (
                  <a href={`tel:${p.phone.replace(/[^+\d]/g, "")}`} aria-label={`Call ${p.name ?? "this student"}`} className="inline-flex min-h-11 items-center font-semibold text-link underline-offset-4 hover:underline">
                    Call
                  </a>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      ))}
      {found.short?.length ? <p className="type-small text-status-alert-fg">Fewer visits: {found.short.map((s) => `${s.name ?? "Student"} (${s.missing} short)`).join(", ")}.</p> : null}
    </div>
  );
}

function TeamBlock({ team, preview, actions, canWrite, live }: { team: Team; preview: ClinicRoundPreview; actions: PreviewActions; canWrite: boolean; live: boolean }) {
  const [swap, setSwap] = React.useState("");
  const [link, setLink] = React.useState(false);
  const { pending, msg, act } = useAct();
  const others = preview.teams.filter((t) => t.key !== team.key);
  // Published (round 15): only teams saved with a lead each can swap.
  const swappable = live ? (team.teamId && team.leadId ? others.filter((t) => t.teamId && t.leadId) : []) : others;
  const swapTo = live ? swappable.find((t) => t.key === swap) : undefined;
  return (
    <RowItem>
      <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="flex min-w-0 flex-wrap items-baseline gap-x-2">
          <span className="type-body font-semibold [overflow-wrap:anywhere]">{teamWord(team.name)}</span>
          <span className="type-small text-muted-foreground type-num">
            {team.members.length} {team.members.length === 1 ? "student" : "students"}. Lead: {team.leadName ?? "none"}
          </span>
        </span>
        {!team.leadId ? <Tag tone="warn">Pick a lead</Tag> : null}
      </div>
      <p className="type-small text-muted-foreground type-num [overflow-wrap:anywhere]">{team.days.length ? team.days.map(dayMonth).join(", ") : "No OPD days"}</p>
      <ul className="flex min-w-0 flex-col">
        {team.members.map((m) => (
          <MemberRow key={m.userId} m={m} team={team} preview={preview} actions={actions} canWrite={canWrite} live={live} />
        ))}
      </ul>
      {canWrite && swappable.length ? (
        <span className="flex flex-wrap items-center gap-2">
          <select aria-label={`Swap the lead of ${teamWord(team.name)} with`} value={swap} disabled={pending !== null} onChange={(e) => setSwap(e.target.value)} className={cn(control, "w-56")}>
            <option value="">Swap lead with</option>
            {swappable.map((t) => (
              <option key={t.key} value={t.key}>
                {teamWord(t.name)} ({t.batch})
              </option>
            ))}
          </select>
          {swap && !live ? (
            <button type="button" disabled={pending !== null} className={btn.ink} onClick={() => void act("swap", () => actions.edit(preview.roundId, { action: "swapLead", a: team.key, b: swap }), () => "Leads swapped.").then((ok) => ok && setSwap(""))}>
              {pending === "swap" ? "Swapping" : "Swap lead"}
            </button>
          ) : null}
        </span>
      ) : null}
      {live && swapTo && team.teamId && swapTo.teamId ? (
        <Confirm
          title={`Swap the leads of ${teamWord(team.name)} and ${teamWord(swapTo.name)}?`}
          body={swapLine(team, swapTo)}
          yes="Swap lead"
          pending={pending !== null}
          onBack={() => setSwap("")}
          onYes={() => {
            const a = team.teamId!;
            const b = swapTo.teamId!;
            void act("swap", () => actions.live(preview.roundId, { action: "swapLead", a, b }), () => "Leads swapped. Both teams are told.").then((ok) => ok && setSwap(""));
          }}
        />
      ) : null}
      {canWrite && live && team.teamId ? (
        link ? (
          <ChatLinkForm teamId={team.teamId} roundId={preview.roundId} live={actions.live} onDone={() => setLink(false)} />
        ) : (
          <button type="button" className={cn(btn.ghost, "self-start")} onClick={() => setLink(true)}>
            Team chat link
          </button>
        )
      ) : null}
      <Msg msg={msg} />
    </RowItem>
  );
}

function ChatLinkForm({ teamId, roundId, live, onDone }: { teamId: string; roundId: string; live: PreviewActions["live"]; onDone: () => void }) {
  const [v, setV] = React.useState("");
  const { pending, msg, act } = useAct();
  return (
    <form
      className="flex min-w-0 flex-wrap items-center gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        void act("link", () => live(roundId, { action: "chatLink", teamId, link: v.trim() || null }), () => "Saved. Nobody is told.").then((ok) => ok && onDone());
      }}
    >
      <input type="url" aria-label="Group chat link" placeholder="https://" value={v} onChange={(e) => setV(e.target.value)} maxLength={300} className={cn(control, "w-72")} />
      <button type="submit" disabled={pending !== null} className={btn.ink}>
        {pending ? "Saving" : v.trim() ? "Save link" : "Clear link"}
      </button>
      <button type="button" className={btn.ghost} onClick={onDone}>
        Cancel
      </button>
      <Msg msg={msg} />
    </form>
  );
}

type Ask = null | { kind: "lead" } | { kind: "move"; to: Team } | { kind: "visit" } | { kind: "remove" };

function MemberRow({ m, team, preview, actions, canWrite, live }: { m: Member; team: Team; preview: ClinicRoundPreview; actions: PreviewActions; canWrite: boolean; live: boolean }) {
  const [ask, setAsk] = React.useState<Ask>(null);
  const { pending, msg, act } = useAct();
  const name = m.name ?? "Student";
  const others = preview.teams.filter((t) => t.key !== team.key && (!live || t.teamId));
  const told = live ? ` ${name} is told.` : "";
  return (
    <li className="flex min-w-0 flex-col gap-2 py-1.5">
      <div className="flex min-h-11 min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-1 lg:pointer-fine:min-h-9">
        <span className="flex min-w-0 flex-wrap items-baseline gap-x-2 type-small">
          <span className={cn("[overflow-wrap:anywhere]", m.lead && "font-semibold")}>{name}</span>
          {m.lead ? <span className="text-muted-foreground">Lead</span> : null}
          {m.gotTime === false ? <Tag tone="warn">Not their time of day</Tag> : null}
          {m.reasons.filter((x) => x !== "time_full").map((x) => (
            <Tag key={x}>{REASON_WORD[x]}</Tag>
          ))}
          {m.locked ? <Tag>Moved by hand</Tag> : null}
        </span>
        {canWrite ? (
          <select
            aria-label={`Change ${name}`}
            value=""
            disabled={pending !== null}
            className={cn(control, "w-44")}
            onChange={(e) => {
              const v = e.target.value;
              if (v === "lead") setAsk({ kind: "lead" });
              else if (v === "visit") setAsk({ kind: "visit" });
              else if (v === "remove") setAsk({ kind: "remove" });
              else if (v.startsWith("to:")) {
                const t = others.find((x) => x.key === v.slice(3));
                if (t) setAsk({ kind: "move", to: t });
              }
            }}
          >
            <option value="">{pending ? "Saving" : "Change"}</option>
            {!m.lead ? <option value="lead">Make lead</option> : null}
            <option value="visit">Move a visit</option>
            {others.map((t) => (
              <option key={t.key} value={`to:${t.key}`}>
                Move to {teamWord(t.name)} ({t.batch})
              </option>
            ))}
            {live ? <option value="remove">Take out</option> : null}
          </select>
        ) : null}
      </div>
      {ask?.kind === "lead" ? (
        <Confirm
          title={`Make ${name} the lead of ${teamWord(team.name)}?`}
          body={live ? "The team is told." : undefined}
          yes="Make lead"
          pending={pending !== null}
          onBack={() => setAsk(null)}
          onYes={() => void act("lead", () => (live && team.teamId ? actions.live(preview.roundId, { action: "lead", teamId: team.teamId, userId: m.userId }) : actions.edit(preview.roundId, { action: "lead", teamKey: team.key, userId: m.userId }))).then((ok) => ok && setAsk(null))}
        />
      ) : null}
      {ask?.kind === "move" ? (
        <Confirm
          title={`Move ${name} to ${teamWord(ask.to.name)}?`}
          body={`${teamWord(ask.to.name)} would have ${ask.to.members.length + 1}.${ask.to.batch !== team.batch ? ` ${name} changes to the ${ask.to.batch}.` : ""} Their OPD days change to that team's days. Travel partners move too.${told}`}
          yes="Move"
          pending={pending !== null}
          onBack={() => setAsk(null)}
          onYes={() => {
            const to = ask.to;
            void act("move", () => (live && to.teamId ? actions.live(preview.roundId, { action: "move", userId: m.userId, toTeamId: to.teamId }) : actions.edit(preview.roundId, { action: "move", userId: m.userId, toTeamKey: to.key }))).then((ok) => ok && setAsk(null));
          }}
        />
      ) : null}
      {ask?.kind === "remove" ? (
        <Confirm title={`Take ${name} out of the schedule?`} body={`Their OPD days from today on are removed. Days already done stay.${told}`} yes="Take out" danger pending={pending !== null} onBack={() => setAsk(null)} onYes={() => void act("remove", () => actions.live(preview.roundId, { action: "remove", userId: m.userId })).then((ok) => ok && setAsk(null))} />
      ) : null}
      {ask?.kind === "visit" ? <VisitMover m={m} preview={preview} actions={actions} live={live} onDone={() => setAsk(null)} /> : null}
      <Msg msg={msg} />
    </li>
  );
}

/** Move one of a student's visits to a date with a free seat. */
function VisitMover({ m, preview, actions, live, onDone }: { m: Member; preview: ClinicRoundPreview; actions: PreviewActions; live: boolean; onDone: () => void }) {
  const [choices, setChoices] = React.useState<VisitChoices | null>(null);
  const [loadErr, setLoadErr] = React.useState<string | null>(null);
  const [from, setFrom] = React.useState("");
  const [to, setTo] = React.useState("");
  const { pending, msg, act } = useAct();
  const name = m.name ?? "Student";
  React.useEffect(() => {
    let on = true;
    actions
      .visitChoices(preview.roundId, m.userId)
      .then((r) => {
        if (!on) return;
        if (r.ok) setChoices(r.data);
        else setLoadErr(r.error);
      })
      .catch(() => on && setLoadErr("Could not reach the server. Check your internet, then try again."));
    return () => {
      on = false;
    };
  }, [actions, preview.roundId, m.userId]);
  const options = choices?.dates.find((d) => d.date === from)?.options ?? [];
  // The full slot (date|batch): a date has a morning and an evening session, so
  // the dropdown must remember which one the admin chose, not just the date.
  const [toDate, toBatch] = to ? (to.split("|") as [string, string]) : ["", ""];
  return (
    <div role="group" aria-label={`Move a visit of ${name}`} className="flex min-w-0 flex-col gap-2 border-y border-[var(--ds-hairline)] py-3">
      <p className="type-small font-semibold">Move one of {name}&apos;s visits</p>
      {loadErr ? (
        <p role="alert" className="type-small text-status-alert-fg">
          {loadErr}
        </p>
      ) : !choices ? (
        <p className="type-small text-muted-foreground">Loading</p>
      ) : !choices.dates.length ? (
        <p className="type-small text-muted-foreground">No visits ahead to move.</p>
      ) : (
        <div className="flex min-w-0 flex-wrap gap-2">
          <select aria-label="Visit to move" value={from} onChange={(e) => { setFrom(e.target.value); setTo(""); }} className={cn(control, "w-48")}>
            <option value="">Pick a visit</option>
            {choices.dates.map((d) => (
              <option key={d.date} value={d.date}>
                {dayShort(d.date)}
              </option>
            ))}
          </select>
          {from ? (
            <select aria-label="Move it to" value={to} onChange={(e) => setTo(e.target.value)} className={cn(control, "w-72")}>
              <option value="">{options.length ? "Move it to" : "No date has a free seat"}</option>
              {options.map((o) => (
                <option key={`${o.date}|${o.batch}`} value={`${o.date}|${o.batch}`}>
                  {dayShort(o.date)}, {o.batch}, {o.teamName ? teamWord(o.teamName) : "another team"}, {o.freeSeats} free{o.ticked ? ", a ticked day" : ""}
                </option>
              ))}
            </select>
          ) : null}
        </div>
      )}
      {live ? <p className="type-caption text-muted-foreground">{name} is told.</p> : null}
      <span className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={pending !== null || !from || !to}
          className={btn.ink}
          onClick={() => void act("visit", () => (live ? actions.live(preview.roundId, { action: "visit", userId: m.userId, fromDate: from, toDate: toDate, ...(toBatch ? { toBatch: toBatch as ClinicBatch } : {}) }) : actions.edit(preview.roundId, { action: "visit", userId: m.userId, fromDate: from, toDate: toDate, ...(toBatch ? { toBatch: toBatch as ClinicBatch } : {}) }))).then((ok) => ok && onDone())}
        >
          {pending ? "Moving" : "Move this visit"}
        </button>
        <button type="button" disabled={pending !== null} className={btn.ghost} onClick={onDone}>
          Back
        </button>
      </span>
      <Msg msg={msg} />
    </div>
  );
}

function ByDay({ preview }: { preview: ClinicRoundPreview }) {
  const [all, setAll] = React.useState(false);
  const days = all ? preview.days : preview.days.slice(0, 60);
  if (!preview.days.length) return <Empty>No OPD days in this schedule.</Empty>;
  return (
    <Block title="By day" count={preview.days.length}>
      <div className="min-w-0 overflow-x-auto">
        <table className={table.root}>
          <thead>
            <tr>
              <th className={table.th}>Date</th>
              <th className={table.th}>Time of day</th>
              <th className={table.th}>Team</th>
              <th className={cn(table.th, "text-right")}>Seats used</th>
            </tr>
          </thead>
          <tbody>
            {days.map((d) => (
              <tr key={`${d.date}|${d.batch}`} className={table.tr}>
                <td className={cn(table.td, "whitespace-nowrap")}>{dayShort(d.date)}</td>
                <td className={table.td}>{BATCH_LABEL[d.batch]}</td>
                <td className={table.td}>
                  <span className="[overflow-wrap:anywhere]">{d.teams.map(teamWord).join(", ") || "No team"}</span>
                  {d.guests.length ? <span className="block text-muted-foreground [overflow-wrap:anywhere]">With them: {d.guests.join(", ")}</span> : null}
                </td>
                <td className={cn(table.td, table.num, d.used > d.seats && "text-status-alert-fg")}>
                  {d.used} of {d.seats}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!all && preview.days.length > days.length ? (
        <button type="button" className={cn(btn.quiet, "self-start")} onClick={() => setAll(true)}>
          Show all {preview.days.length} days
        </button>
      ) : null}
    </Block>
  );
}

function NotInSchedule({ preview, add, canWrite }: { preview: ClinicRoundPreview; add: PreviewActions["live"]; canWrite: boolean }) {
  const list = preview.notInSchedule ?? [];
  return (
    <Block title="Not in the schedule" count={list.length}>
      <Rows label="Not in the schedule">
        {list.map((p) => (
          <AddRow key={p.userId} p={p} preview={preview} add={add} canWrite={canWrite} />
        ))}
      </Rows>
    </Block>
  );
}

function AddRow({ p, preview, add, canWrite }: { p: { userId: string; name: string | null }; preview: ClinicRoundPreview; add: PreviewActions["live"]; canWrite: boolean }) {
  const teams = [...preview.teams].filter((t) => t.teamId).sort((a, b) => a.members.length - b.members.length);
  const [to, setTo] = React.useState("");
  const [asking, setAsking] = React.useState(false);
  const { pending, msg, act } = useAct();
  const name = p.name ?? "Student";
  return (
    <RowItem>
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
        <span className="type-small font-semibold [overflow-wrap:anywhere]">{name}</span>
        {canWrite && !asking ? (
          <button type="button" className={btn.quiet} onClick={() => setAsking(true)}>
            Add to schedule
          </button>
        ) : null}
      </div>
      {asking ? (
        <Confirm
          title={`Add ${name} to the schedule?`}
          body={`They join the team below and get its days ahead, minus dates they are away. ${name} is told.`}
          yes="Add to schedule"
          pending={pending !== null}
          onBack={() => setAsking(false)}
          onYes={() => void act("add", () => add(preview.roundId, { action: "add", userId: p.userId, ...(to ? { toTeamId: to } : {}) })).then((ok) => ok && setAsking(false))}
        >
          <select aria-label="Team" value={to} onChange={(e) => setTo(e.target.value)} className={cn(control, "w-64")}>
            <option value="">The smallest team of their time of day</option>
            {teams.map((t) => (
              <option key={t.key} value={t.teamId!}>
                {teamWord(t.name)} ({t.batch}, {t.members.length})
              </option>
            ))}
          </select>
        </Confirm>
      ) : null}
      <Msg msg={msg} />
    </RowItem>
  );
}
