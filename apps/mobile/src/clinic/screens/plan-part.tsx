import { CalendarCog, FileText } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import type * as W from "@/api/contract";
import { go } from "@/api/prefetch";
import { Button, Label, Stone, T } from "@/ds";
import { Press } from "@/motion";
import { space, useTheme } from "@/theme";
import { todayIST } from "../logic";
import { PLAN_WORDS } from "../plan";
import { Line, StoneList } from "../ui";
import { WholeSchedule } from "../whole-schedule";

/** The calm line every adaptive OPD screen shows before the server has the plan. */
/** No plan yet (the planner is off, or OPD is not set up for the cohort): one calm line, never "not switched on" (owner, 21 Dec 2026). */
export const NOT_SET_UP = { title: "No OPD days yet", body: "Your OPD days show here once the schedule is published." };

/** A small link button under the card ("Availability", "Case papers 2"), 44px tall. */
function CardLink({ label, icon: Icon, count, onPress, testID }: { label: string; icon: typeof FileText; count?: number; onPress: () => void; testID: string }) {
  const c = useTheme();
  return (
    <Press testID={testID} accessibilityRole="button" accessibilityLabel={count ? `${label}, ${count} to upload` : label} onPress={onPress} scale={0.96} innerStyle={{ minHeight: 44, flexDirection: "row", alignItems: "center", gap: space[2], paddingHorizontal: space[3], borderRadius: 999, borderWidth: 1.5, borderColor: c.cardLine }}>
      <Icon size={16} color={c.ink} />
      <T v="small">{label}</T>
      {count ? (
        <View style={{ minWidth: 22, height: 22, paddingHorizontal: 6, borderRadius: 11, backgroundColor: c.warnBg, alignItems: "center", justifyContent: "center" }}>
          <T v="caption" num style={{ color: c.warnFg }}>
            {count}
          </T>
        </View>
      ) : null}
    </Press>
  );
}

/**
 * My OPD, planned ahead: where I stand (next day, or why there is none yet),
 * my internship, papers to upload, and what changed and why. The cases ring
 * and the day list below it stay as they were; this card is only drawn when
 * the server sends a plan, so older servers show the screen as before.
 */
export function PlanPart({ plan, testID = "opd-plan" }: { plan: W.ClinicMyOpdPlan; testID?: string }) {
  const today = todayIST();
  const [all, setAll] = React.useState(false);
  const next = plan.upcoming[0];
  const statusLine = PLAN_WORDS.status(plan);
  const internship = PLAN_WORDS.internship(plan);
  const papers = plan.papers.due + plan.papers.overdue + plan.papers.changes;
  const papersLine = PLAN_WORDS.papers(plan.papers);
  const updates = all ? plan.updates : plan.updates.slice(0, 3);
  const tentative = plan.status === "scheduled" || plan.status === "waiting" || plan.status === "not_started";
  return (
    <View style={{ gap: space[5] }} testID={testID}>
      <Stone pad={space[5]}>
        <View style={{ gap: space[2] }}>
          <T v="label" tone="muted" accessibilityRole="header">
            {PLAN_WORDS.title}
          </T>
          {plan.status === "scheduled" && next ? (
            <View style={{ gap: 2 }}>
              <T v="h3" num testID={`${testID}-next`}>
                {PLAN_WORDS.next(next, today)}
              </T>
              {next.teamMates || (next.teamMateNames?.length ?? 0) ? (
                <T v="small" tone="muted">
                  {PLAN_WORDS.teamMates(next.teamMates, next.teamMateNames)}
                </T>
              ) : null}
            </View>
          ) : statusLine ? (
            <T v="bodyStrong" testID={`${testID}-status`}>
              {statusLine}
            </T>
          ) : null}
          {tentative ? (
            <T v="small" tone="muted" testID={`${testID}-tentative`}>
              {PLAN_WORDS.tentative}
            </T>
          ) : null}
          {internship ? (
            <T v="small" tone="muted" num>
              {internship}
            </T>
          ) : null}
          {papersLine ? (
            <T v="small" tone={plan.papers.overdue ? "alert" : "muted"} num testID={`${testID}-papers`}>
              {papersLine}
            </T>
          ) : null}
          {plan.status === "needs_details" ? (
            <Button label={PLAN_WORDS.fillIn} onPress={() => go("/clinic/availability")} testID={`${testID}-fill`} style={{ marginTop: space[2] }} />
          ) : (
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2], marginTop: space[2] }}>
              <CardLink label="Availability" icon={CalendarCog} onPress={() => go("/clinic/availability")} testID={`${testID}-availability`} />
              <CardLink label={PLAN_WORDS.papersLink} icon={FileText} count={papers} onPress={() => go("/clinic/papers")} testID={`${testID}-papers-link`} />
            </View>
          )}
        </View>
      </Stone>
      {plan.schedule?.length ? <WholeSchedule days={plan.schedule} today={today} testID={`${testID}-whole`} /> : null}
      {plan.updates.length ? (
        <View style={{ gap: space[2] }}>
          <Label action={plan.updates.length > 3 && !all ? <Button kind="text" full={false} small label="Show all" onPress={() => setAll(true)} testID={`${testID}-all-changes`} /> : undefined}>{PLAN_WORDS.changes}</Label>
          <StoneList testID={`${testID}-changes`}>
            {updates.map((u) => (
              <Line key={u.id || u.at + u.text}>
                <T v="small" style={{ flex: 1 }}>
                  {u.text}
                </T>
              </Line>
            ))}
          </StoneList>
        </View>
      ) : null}
    </View>
  );
}
