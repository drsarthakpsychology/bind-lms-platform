import { Award, CalendarOff, ClipboardList, FileUp, Megaphone, MessageCircleQuestionMark, QrCode, Users } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import { useAssignments } from "@/api/learn";
import { go, pushOnce } from "@/api/prefetch";
import type { HomeData } from "@/api/queries";
import type { OpdPage } from "@/clinic/contract";
import { inIndia, rangeLabel, sessionMeta, sessionTitle } from "@/clinic/logic";
import { prefCard } from "@/clinic/rounds";
import { Block, BlockLink, Stone, T } from "@/ds";
import { ProgressFill } from "@/motion";
import { openTarget } from "@/nav/targets";
import { dueWord, groupRows, openCount } from "@/screens/learn/assignments";
import { space, useTheme } from "@/theme";
import { bigDay, casesTile, dayName, type NextOpd } from "./today-data";
import type { ClinicTiles } from "./use-clinic";

/**
 * The tiles of Today and the Clinic tab (docs/DESIGN.md). Each does one job
 * and opens one place. Lime is the main action: Scan while a class is open,
 * else Continue lesson.
 */

/** My team, its lead and the lead's updates (the team screens' own page). */
export const TEAM_HREF = "/clinic/team";

/** A class is open: Scan in, or Scan out while you are in. Classes only; OPD is marked by the admin. */
export function ScanTile({ s }: { s: NonNullable<ClinicTiles["scan"]> }) {
  const out = s.mine?.state === "in";
  return <Block wide tone="lime" icon={QrCode} label={out ? "Scan out" : "Scan in"} title={sessionTitle(s)} note={sessionMeta(s)} onPress={() => go("/clinic/scan")} testID="home-scan" />;
}

/** The next OPD day, the date read from across the room. A student who does OPD but has no day yet is told so. */
export function OpdTile({ next, team, today }: { next: NextOpd | null; team: string | null; today: string }) {
  if (!next) return <Block wide label="Next OPD" title="No day yet" note="Your day shows here when the schedule is out." onPress={() => go("/clinic/opd")} testID="tile-opd" />;
  const big = bigDay(next.date, today);
  return <Block wide tone="blue" label="Next OPD" side={inIndia(rangeLabel(next.start, next.end))} big={big} note={[dayName(next.date), team].filter(Boolean).join("\n")} onPress={() => go("/clinic/opd")} testID="tile-opd" />;
}

export function ClassTile({ s, today, wide, lead }: { s: NonNullable<ClinicTiles["nextClass"]>; today: string; wide?: boolean; /** No OPD tile above: this one is the blue one. */ lead?: boolean }) {
  const when = inIndia(rangeLabel(s.start, s.end));
  return <Block wide={wide} tone={lead ? "blue" : "soft"} label="Next class" side={wide ? when : undefined} big={bigDay(s.date, today)} note={[wide ? null : when, sessionTitle(s)].filter(Boolean).join("\n")} onPress={() => go("/clinic/schedule")} testID="tile-class" />;
}

/** Cases of the 8, with extra cases beside it. Opens the case papers; a visit still to write up comes first. */
export function CasesTile({ opd, waiting }: { opd: OpdPage; /** A count saved on this phone, not sent yet. */ waiting?: number }) {
  const c = useTheme();
  const t = casesTile(opd);
  const due = opd.visits.filter((v) => v.status === "to_log").length;
  return (
    <Block label="Cases" icon={waiting ? undefined : FileUp} side={waiting ? "Waiting to send" : undefined} big={t.big} note={due ? (due === 1 ? "1 visit to write up" : `${due} visits to write up`) : t.note} onPress={() => go(due ? "/clinic/opd" : "/clinic/papers")} testID="tile-cases">
      <ProgressFill pct={t.pct} height={6} delay={300} color={c.accent} track={c.hairline} />
    </Block>
  );
}

export function TeamTile({ team }: { team: NonNullable<ClinicTiles["team"]> }) {
  const lead = team.members.find((m) => m.lead)?.name ?? team.lead?.name;
  return <Block label="My team" icon={Users} title={team.name} note={lead ? `${lead.split(" ")[0]} leads` : `${team.members.length} of you`} onPress={() => go(TEAM_HREF)} testID="tile-team" />;
}

/**
 * Updates: the admin's note for today, then the lead's updates. The slot takes
 * any block that draws itself (`<TeamUpdatesBlock />` from the team screens).
 */
export function UpdatesSlot({ note, children }: { note: string | null | undefined; children?: React.ReactNode }) {
  const c = useTheme();
  if (!note && !children) return null;
  return (
    <View testID="updates-slot" style={{ flexBasis: "100%", gap: space[2] }}>
      {note ? (
        <Stone testID="today-note">
          <View style={{ flexDirection: "row", gap: space[3], alignItems: "flex-start" }}>
            <Megaphone size={20} color={c.accent} strokeWidth={2} style={{ marginTop: 2 }} />
            <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
              <T v="caption" tone="muted">
                From the admin
              </T>
              <T>{note}</T>
            </View>
          </View>
        </Stone>
      ) : null}
      {children}
    </View>
  );
}

/** The lesson to carry on with. Lime unless a class is waiting to be scanned. */
export function LessonTile({ data, quiet, wide }: { data: HomeData; quiet?: boolean; wide?: boolean }) {
  const { step, allDone, progress, welcomeBack } = data;
  if (allDone) return <Block wide={wide} tone={quiet ? "soft" : "lime"} label="All caught up" title="Try a case" note="Nothing left to do today" grow={() => pushOnce("/practise")} testID="home-continue" />;
  if (!step) return null;
  const first = !welcomeBack && step.kind === "lecture";
  return (
    <Block wide={wide} tone={quiet ? "soft" : "lime"} label={first ? "Start your first lecture" : step.kind === "lecture" ? "Next lesson" : "Continue"} title={step.title || "Carry on"} note={step.meta ?? undefined} grow={() => openTarget(step.target)} testID="home-continue">
      {progress ? <ProgressFill pct={progress.pct} height={6} delay={300} color={quiet ? undefined : "#111111"} track="rgba(17,17,17,0.18)" /> : null}
    </Block>
  );
}

/** Tasks still to hand in: how many, and the soonest one. Nothing when there is none. */
export function TasksTile({ now }: { now: number }) {
  const items = useAssignments().data?.items ?? [];
  const n = openCount(items);
  if (!n) return null;
  const { redo, todo } = groupRows(items);
  const first = redo[0] ?? todo[0];
  return <Block label={n === 1 ? "Task due" : "Tasks due"} icon={ClipboardList} big={String(n)} note={first ? [first.title, redo[0] ? "Do it again" : dueWord(first.dueAt, now)].filter(Boolean).join("\n") : undefined} onPress={() => go("/assignments")} testID="tile-tasks" />;
}

/** The OPD form is waiting to be filled: before anything else on the page. */
export function PrefTile({ due }: { due: Parameters<typeof prefCard>[0] }) {
  const card = due && !due.filled ? prefCard(due) : null;
  return card ? <BlockLink tone="ink" label={card.title} meta={card.meta} onPress={() => go("/clinic/opd")} testID="home-opd-round" /> : null;
}

export const CantCome = ({ left }: { left?: number | null }) => <BlockLink icon={CalendarOff} label="I can't come" meta={typeof left === "number" ? (left === 1 ? "1 leave left" : `${left} leaves left`) : undefined} onPress={() => go("/clinic/leave")} testID="tile-cant-come" />;

export const CertificatesTile = () => <Block label="Certificates" icon={Award} title="Yours to keep" onPress={() => go("/certificates")} testID="tile-certificates" />;
export const DoubtsTile = () => <Block label="Doubts" icon={MessageCircleQuestionMark} title="Ask, or read answers" onPress={() => go("/doubts")} testID="tile-doubts" />;
