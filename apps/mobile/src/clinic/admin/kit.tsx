import type { UseQueryResult } from "@tanstack/react-query";
import { Loaded as AdminLoaded } from "@/admin/kit";
import { EmptyState } from "@/admin/ui";
import { notSetUp } from "../loaded";
import { Minus, Plus } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import { IconButton, Skeleton, SkeletonChips, SkeletonGroup, SkeletonRow, SkeletonStatRow, SkeletonTitle, T } from "@/ds";
import { Press } from "@/motion";
import { haptic } from "@/lib/haptics";
import { layout, space, useTheme } from "@/theme";

/** A number with − and + (44px each), for seats, leaves and cases. Also adjustable with a screen reader. */
export function Stepper({ value, onChange, min = 0, max = 99, step = 1, label, testID, small }: { value: number; onChange: (n: number) => void; min?: number; max?: number; /** 0.5 for halves (cases per visit). */ step?: number; label: string; testID?: string; small?: boolean }) {
  const c = useTheme();
  const set = (n: number) => {
    const v = Math.round(Math.max(min, Math.min(max, n)) * 100) / 100;
    if (v !== value) {
      haptic.select();
      onChange(v);
    }
  };
  return (
    <View
      testID={testID}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ min, max, now: value }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={(e) => set(value + (e.nativeEvent.actionName === "increment" ? step : -step))}
      style={{ flexDirection: "row", alignItems: "center", gap: small ? 0 : space[1] }}
    >
      <IconButton label={`${label}: one less`} onPress={() => set(value - step)} testID={testID ? `${testID}-minus` : undefined}>
        <Minus size={18} color={value <= min ? c.faint : c.ink} />
      </IconButton>
      <T v={small ? "bodyStrong" : "h3"} num center style={{ minWidth: small ? 24 : 36 }} testID={testID ? `${testID}-value` : undefined}>
        {value}
      </T>
      <IconButton label={`${label}: one more`} onPress={() => set(value + step)} testID={testID ? `${testID}-plus` : undefined}>
        <Plus size={18} color={value >= max ? c.faint : c.ink} />
      </IconButton>
    </View>
  );
}

/** Pick one of a few words (a weekday, a kind, a batch): 44px chips that wrap. */
/** `disabled`: shown as it is, read only (a View Admin, a completed cohort): dimmed and not pressable. */
export function Pills<V extends string>({ options, value, onChange, label, testID, disabled }: { options: { id: V; name: string }[]; value: V | null; onChange: (v: V) => void; label: string; testID?: string; disabled?: boolean }) {
  const c = useTheme();
  return (
    <View style={{ gap: space[2] }}>
      <T v="small">{label}</T>
      <View accessibilityRole="radiogroup" accessibilityLabel={label} accessibilityState={{ disabled: !!disabled }} style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2], opacity: disabled ? 0.55 : 1 }}>
        {options.map((o) => {
          const on = o.id === value;
          return (
            <Press
              key={o.id}
              testID={testID ? `${testID}-${o.id}` : undefined}
              accessibilityRole="radio"
              accessibilityState={{ selected: on, checked: on, disabled: !!disabled }}
              disabled={disabled}
              onPress={() => {
                if (disabled) return;
                haptic.select();
                onChange(o.id);
              }}
              scale={0.94}
              innerStyle={{ minHeight: 44, minWidth: 44, paddingHorizontal: space[3], borderRadius: 10, alignItems: "center", justifyContent: "center", borderWidth: 1.5, borderColor: on ? c.link : c.cardLine, backgroundColor: on ? c.pill : "transparent" }}
            >
              <T v="small" style={{ color: on ? c.link : c.ink }}>
                {o.name}
              </T>
            </Press>
          );
        })}
      </View>
    </View>
  );
}

/** Many of a few (cohorts): the same chips, each toggles. */
export function MultiPills({ options, value, onChange, label, testID }: { options: { id: string; name: string }[]; value: string[]; onChange: (v: string[]) => void; label: string; testID?: string }) {
  const c = useTheme();
  return (
    <View style={{ gap: space[2] }}>
      <T v="small">{label}</T>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
        {options.map((o) => {
          const on = value.includes(o.id);
          return (
            <Press
              key={o.id}
              testID={testID ? `${testID}-${o.id}` : undefined}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              onPress={() => {
                haptic.select();
                onChange(on ? value.filter((x) => x !== o.id) : [...value, o.id]);
              }}
              scale={0.94}
              innerStyle={{ minHeight: 44, paddingHorizontal: space[3], borderRadius: 10, alignItems: "center", justifyContent: "center", borderWidth: 1.5, borderColor: on ? c.link : c.cardLine, backgroundColor: on ? c.pill : "transparent" }}
            >
              <T v="small" style={{ color: on ? c.link : c.ink }}>
                {o.name}
              </T>
            </Press>
          );
        })}
      </View>
    </View>
  );
}

/** A label on the left and a part on the right, one line tall (a stepper, a switch). */
export function LineRow({ label, meta, children, testID }: { label: string; meta?: string; children: React.ReactNode; testID?: string }) {
  const c = useTheme();
  return (
    <View testID={testID} style={{ minHeight: layout.row, flexDirection: "row", alignItems: "center", gap: space[3], borderTopWidth: 1, borderColor: c.hairline, paddingVertical: space[1] }}>
      <View style={{ flex: 1, minWidth: 0 }}>
        <T v="bodyStrong">{label}</T>
        {meta ? (
          <T v="small" tone="muted">
            {meta}
          </T>
        ) : null}
      </View>
      {children}
    </View>
  );
}

/** Loading to content for the admin clinic screens: the plain admin states, and a calm line while the clinic is not set up. */
export function ClinicLoaded<D>({ q, skeleton, what, children }: { q: UseQueryResult<D>; skeleton?: React.ReactNode; what?: string; admin?: boolean; children: (data: D) => React.ReactNode }) {
  if (q.data === undefined && q.isError && notSetUp(q.error)) return <EmptyState title="Not switched on yet" body="Schedule, attendance, leave and OPD start working here once the clinic is set up." testID="clinic-off" />;
  return (
    <AdminLoaded q={q} skeleton={skeleton} what={what} soon>
      {children}
    </AdminLoaded>
  );
}

/* ------------------------------------------------------------ skeletons */
/*
 * The admin clinic screens' skeletons, each in the shape of that screen's
 * first screenful (heights and corners from the parts they stand in for:
 * 52px fields and buttons, 76px tiles, 56px rows), so the page does not jump
 * when it lands. They all wait 120ms before showing (SkeletonGroup).
 */

const Box = ({ h, flex }: { h: number; flex?: boolean }) => <Skeleton h={h} r={layout.radius} style={flex ? { flex: 1 } : undefined} />;
const Rows = ({ n }: { n: number }) => (
  <View>
    {Array.from({ length: n }, (_, i) => (
      <SkeletonRow key={i} i={i} />
    ))}
  </View>
);
const TileLine = ({ n }: { n: number }) => (
  <View style={{ flexDirection: "row", gap: space[2] }}>
    {Array.from({ length: n }, (_, i) => (
      <Box key={i} h={76} flex />
    ))}
  </View>
);

/** Clinic (the admin's day): the day field, the two add buttons, the tiles, then the sessions. */
export function ClinicDaySkeleton() {
  return (
    <SkeletonGroup gap={space[5]} label="Loading today's sessions" testID="clinic-day-skeleton">
      <Box h={layout.primary} />
      <View style={{ flexDirection: "row", gap: space[2] }}>
        <Box h={layout.primary} flex />
        <Box h={layout.primary} flex />
      </View>
      <View style={{ gap: space[2] }}>
        <TileLine n={3} />
        <TileLine n={3} />
      </View>
      <SkeletonTitle w="36%" />
      <Rows n={3} />
    </SkeletonGroup>
  );
}

/** One session: the date lines, the code panel, the four count tiles, the filter chips, the roster. */
export function ClinicSessionSkeleton() {
  return (
    <SkeletonGroup gap={space[5]} label="Loading this session" testID="clinic-session-skeleton">
      <View style={{ gap: space[2] }}>
        <Skeleton w="44%" h={14} />
        <Skeleton w="60%" h={16} />
      </View>
      <Box h={120} />
      <SkeletonChips n={2} />
      <Rows n={6} />
    </SkeletonGroup>
  );
}

/** A list screen: an optional search box, numbers and chips over the rows (allowances, trackers, sessions). */
export function ClinicListSkeleton({ rows = 6, search, figures, chips, testID = "clinic-list-skeleton" }: { rows?: number; search?: boolean; figures?: number; chips?: boolean; testID?: string }) {
  return (
    <SkeletonGroup gap={space[4]} testID={testID}>
      {search ? <Box h={layout.target} /> : null}
      {figures ? <SkeletonStatRow n={figures} /> : null}
      {chips ? <SkeletonChips n={3} /> : null}
      <Rows n={rows} />
    </SkeletonGroup>
  );
}

/** Requests one under the other (leave, same day every week): a name and what was asked, the reason, the two answers. */
export function ClinicRequestsSkeleton({ n = 3, testID = "clinic-requests-skeleton" }: { n?: number; testID?: string }) {
  return (
    <SkeletonGroup gap={0} testID={testID}>
      {Array.from({ length: n }, (_, i) => (
        <View key={i} style={{ paddingVertical: space[4], gap: space[2] }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
            <View style={{ flex: 1, gap: space[2] }}>
              <Skeleton w={i % 2 ? "48%" : "58%"} h={16} />
              <Skeleton w="40%" h={12} />
            </View>
            <Skeleton w={64} h={24} r={12} />
          </View>
          <Skeleton w="82%" h={12} />
          <View style={{ flexDirection: "row", gap: space[2], paddingTop: space[1] }}>
            <Skeleton w={96} h={40} r={layout.radius} />
            <Skeleton w={96} h={40} r={layout.radius} />
          </View>
        </View>
      ))}
    </SkeletonGroup>
  );
}

/** Grouped screens (timetable, OPD, teams, the team schedule): an optional button, then headed groups of rows. */
export function ClinicSectionsSkeleton({ sections = 2, rows = 3, button, testID = "clinic-sections-skeleton" }: { sections?: number; rows?: number; button?: boolean; testID?: string }) {
  return (
    <SkeletonGroup gap={space[5]} testID={testID}>
      {button ? <Box h={layout.primary} /> : null}
      {Array.from({ length: sections }, (_, i) => (
        <View key={i} style={{ gap: space[3] }}>
          <SkeletonTitle w={i % 2 ? "34%" : "44%"} />
          <Rows n={rows} />
        </View>
      ))}
    </SkeletonGroup>
  );
}
