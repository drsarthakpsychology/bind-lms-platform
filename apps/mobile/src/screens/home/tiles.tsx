import { Award, CalendarOff, FileUp, Megaphone, MessageCircleQuestionMark, QrCode, Users } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import { go, pushOnce } from "@/api/prefetch";
import type { HomeData } from "@/api/queries";
import type { OpdPage } from "@/clinic/contract";
import { inIndia, minutesOf, rangeLabel, sessionMeta, sessionTitle } from "@/clinic/logic";
import { prefCard } from "@/clinic/rounds";
import { Block, BlockLink, Stone, T } from "@/ds";
import { ProgressFill } from "@/motion";
import { openTarget } from "@/nav/targets";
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

/** Under the OPD day: for today how long is left ("Starts in 4 hours", "On now"), else the weekday. */
export function opdNote(next: NextOpd, today: string, minute: number): string {
  if (next.date !== today) return dayName(next.date);
  const left = minutesOf(next.start) - minute;
  if (left <= 0) return minute < minutesOf(next.end) ? "On now" : "";
  if (left < 60) return `Starts in ${left} min`;
  const h = Math.round(left / 60);
  return `Starts in ${h} ${h === 1 ? "hour" : "hours"}`;
}

/** The next OPD day, the date read from across the room. A student who does OPD but has no day yet is told so. */
export function OpdTile({ next, team, today, minute }: { next: NextOpd | null; team: string | null; today: string; /** Now, in minutes since midnight in India. */ minute: number }) {
  if (!next) return <Block wide label="Next OPD" title="No day yet" note="Your day shows here when the schedule is out." grow={() => go("/clinic/opd")} testID="tile-opd" />;
  const big = bigDay(next.date, today);
  return <Block wide tone="blue" label="Next OPD" side={inIndia(rangeLabel(next.start, next.end))} big={big} note={[opdNote(next, today, minute), team].filter(Boolean).join("\n")} grow={() => go("/clinic/opd")} testID="tile-opd" />;
}

export function ClassTile({ s, today, wide, lead }: { s: NonNullable<ClinicTiles["nextClass"]>; today: string; wide?: boolean; /** No OPD tile above: this one is the blue one. */ lead?: boolean }) {
  const when = inIndia(rangeLabel(s.start, s.end));
  return <Block wide={wide} tone={lead ? "blue" : "soft"} label="Next class" side={wide ? when : undefined} big={bigDay(s.date, today)} note={[wide ? null : when, sessionTitle(s)].filter(Boolean).join("\n")} grow={() => go("/clinic/schedule")} testID="tile-class" />;
}

/** Cases of the 8, with extra cases beside it. Opens My cases. */
export function CasesTile({ opd }: { opd: OpdPage }) {
  const c = useTheme();
  const t = casesTile(opd);
  const due = opd.visits.filter((v) => v.status === "to_log").length;
  return (
    <Block label="My cases" icon={FileUp} big={t.big} note={due ? (due === 1 ? "1 OPD day to send" : `${due} OPD days to send`) : t.note} grow={() => go("/clinic/papers")} testID="tile-cases">
      <ProgressFill pct={t.pct} height={6} delay={300} color={c.accent} track={c.hairline} />
    </Block>
  );
}

/** My team: who is in it at a glance, and who leads. */
export function TeamTile({ team }: { team: NonNullable<ClinicTiles["team"]> }) {
  const lead = team.members.find((m) => m.lead)?.name ?? team.lead?.name;
  return (
    <Block label="My team" icon={Users} title={team.name} note={lead ? `${lead.split(" ")[0]} leads` : undefined} grow={() => go(TEAM_HREF)} testID="tile-team">
      <Faces names={team.members.map((m) => m.name ?? "")} />
    </Block>
  );
}

const FACES = 4;
/** The first letters of up to four people, then how many more. */
export function Faces({ names }: { names: readonly string[] }) {
  const c = useTheme();
  if (names.length < 2) return null;
  const shown = names.length > FACES + 1 ? names.slice(0, FACES) : names;
  const more = names.length - shown.length;
  return (
    <View style={{ flexDirection: "row" }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {[...shown.map((n) => (n.trim()[0] ?? "").toUpperCase()), ...(more ? [`+${more}`] : [])].map((x, i) => (
        <View key={i} style={{ width: 30, height: 30, marginLeft: i ? -6 : -2, borderRadius: 15, borderWidth: 2, borderColor: c.card, backgroundColor: x[0] === "+" ? c.ink : c.bg, alignItems: "center", justifyContent: "center" }}>
          <T v="caption" num maxFontSizeMultiplier={1} style={{ color: x[0] === "+" ? c.bg : c.ink }}>
            {x}
          </T>
        </View>
      ))}
    </View>
  );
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
  const c = useTheme();
  const { step, allDone, progress, welcomeBack } = data;
  if (allDone) return <Block wide={wide} tone={quiet ? "soft" : "lime"} label="All caught up" title="Try a case" note="Nothing left to do today" grow={() => pushOnce("/practise")} testID="home-continue" />;
  if (!step) return null;
  const first = !welcomeBack && step.kind === "lecture";
  return (
    <Block wide={wide} tone={quiet ? "soft" : "lime"} label={first ? "Start your first lecture" : step.kind !== "lecture" ? "Continue" : progress ? "Carry on" : "Next lesson"} title={step.title || "Carry on"} note={step.meta ?? undefined} grow={() => openTarget(step.target)} testID="home-continue">
      {progress ? <ProgressFill pct={progress.pct} height={6} delay={300} color={quiet ? undefined : "#111111"} track={quiet ? c.hairline : "rgba(17,17,17,0.18)"} /> : null}
    </Block>
  );
}

/** The OPD form is waiting to be filled: before anything else on the page. */
export function PrefTile({ due }: { due: Parameters<typeof prefCard>[0] }) {
  const card = due && !due.filled ? prefCard(due) : null;
  return card ? <BlockLink tone="ink" label={card.title} meta={card.meta} onPress={() => go("/clinic/opd")} testID="home-opd-round" /> : null;
}

export const CantCome = ({ left }: { left?: number | null }) => <BlockLink icon={CalendarOff} label="I can't come" meta={typeof left === "number" ? (left === 1 ? "1 leave left" : `${left} leaves left`) : undefined} onPress={() => go("/clinic/leave")} testID="tile-cant-come" />;

export const CertificatesTile = () => <BlockLink icon={Award} label="Certificates" onPress={() => go("/certificates")} testID="tile-certificates" />;
export const DoubtsTile = () => <BlockLink icon={MessageCircleQuestionMark} label="Doubts" onPress={() => go("/doubts")} testID="tile-doubts" />;
