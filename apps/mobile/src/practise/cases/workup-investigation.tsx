import { Check, Clock, FileText, IndianRupee, User, X } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import { Chips, Label, Stone, T } from "@/ds";
import { layout, space, useTheme } from "@/theme";
import { Tile } from "../parts";
import type { InvestigationView, PathRow, WorkupAction, WorkupView } from "../types";

/**
 * The investigation layer of the daily work-up on the phone, as on the
 * website (src/app/(dashboard)/practice/daily/investigation-parts.tsx): the
 * running differential with rough confidence, collateral on its own time
 * budget, what tests cost, and the debrief that sets the student's path
 * beside the consultant's. Only what the server sent is drawn; nothing is
 * marked on the phone.
 */

type Act = (a: WorkupAction) => void;

/** Rough confidence, in words. The numbers are only weights for the server's scoring. */
export const CONF = [
  { v: 6, word: "Likely" },
  { v: 3, word: "Possible" },
  { v: 1, word: "Less likely" },
] as const;
export const DEFAULT_CONF = [6, 3, 1];

export function confWord(v: number): string {
  return v >= 5 ? "Likely" : v >= 2 ? "Possible" : "Less likely";
}

/** Rupees with Indian grouping (12,34,567), written out so it never depends on the phone's locale data. */
export function rupees(n: number): string {
  const s = String(Math.max(0, Math.round(n)));
  if (s.length <= 3) return `₹${s}`;
  const head = s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return `₹${head},${s.slice(-3)}`;
}

export function daysWord(d: number): string {
  return d === 0 ? "same day" : d === 1 ? "next day" : `${d} days`;
}

/** Toggle one pick in a ranked three, keeping each pick's confidence beside it. */
export function toggleRank(rank: string[], conf: number[], id: string): { rank: string[]; conf: number[] } {
  const at = rank.indexOf(id);
  if (at >= 0) return { rank: rank.filter((x) => x !== id), conf: conf.filter((_, i) => i !== at) };
  if (rank.length >= 3) return { rank, conf };
  return { rank: [...rank, id], conf: [...conf, DEFAULT_CONF[rank.length]!] };
}

/** Pick three from the pool, most likely first, then say how likely each is. */
export function RankPicker({ pool, rank, conf, onChange, testPrefix }: { pool: { id: string; name: string }[]; rank: string[]; conf: number[]; onChange: (r: { rank: string[]; conf: number[] }) => void; testPrefix: string }) {
  const name = (id: string) => pool.find((x) => x.id === id)?.name ?? id;
  return (
    <View style={{ gap: space[3] }}>
      <View style={{ gap: space[2] }}>
        {pool.map((x) => {
          const at = rank.indexOf(x.id);
          return <Tile key={x.id} testID={`${testPrefix}-${x.id}`} text={at >= 0 ? `${at + 1}. ${x.name}` : x.name} accessibilityLabel={at >= 0 ? `${x.name}, your choice ${at + 1}` : x.name} state={at >= 0 ? "on" : rank.length >= 3 ? "dim" : "idle"} onPress={() => onChange(toggleRank(rank, conf, x.id))} />;
        })}
      </View>
      {rank.length ? (
        <View style={{ gap: space[3] }}>
          <Label>How likely is each?</Label>
          {rank.map((id, i) => (
            <Stone key={id} style={{ gap: space[2] }}>
              <T v="bodyStrong">{`${i + 1}. ${name(id)}`}</T>
              <Chips label={`How likely: ${name(id)}`} options={CONF.map((c) => ({ id: String(c.v), name: c.word }))} value={String(conf[i] ?? DEFAULT_CONF[i])} onChange={(v) => onChange({ rank, conf: conf.map((x, j) => (j === i ? Number(v) : x)) })} />
            </Stone>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const SNAP_TITLE = { h: "Your differential after the history", m: "Your differential after the mental state" } as const;

/** A running differential, committed (from the thumb button) before the stage goes on. */
export function SnapStep({ inv, at, rank, conf, onChange }: { inv: InvestigationView; at: "h" | "m"; rank: string[]; conf: number[]; onChange: (r: { rank: string[]; conf: number[] }) => void }) {
  const prev = inv.snaps[inv.snaps.length - 1];
  return (
    <View style={{ gap: space[3] }} testID={`workup-snap-${at}`}>
      <T v="h3" accessibilityRole="header">
        {SNAP_TITLE[at]}
      </T>
      <T v="small" tone="muted">
        Pick your three most likely, the most likely first, and say how likely each is.
      </T>
      {prev ? <T v="small">{`Last time: ${prev.items.map((x) => `${x.name} (${confWord(x.c).toLowerCase()})`).join(", ")}`}</T> : null}
      <RankPicker pool={inv.pool ?? []} rank={rank} conf={conf} onChange={onChange} testPrefix="workup-snapdx" />
    </View>
  );
}

const YIELD_WORD = { 2: "Changed the picture.", 1: "Added something.", 0: "Added little." } as const;

/** Informants and documents, on their own time budget. */
export function CollateralPanel({ c, now, act, pending }: { c: NonNullable<InvestigationView["collateral"]>; now: boolean; act: Act; pending: boolean }) {
  const t = useTheme();
  const left = c.budget - c.used;
  const shown = c.sources.filter((s) => now || s.opened || s.text);
  if (!shown.length) return null;
  return (
    <View style={{ gap: space[2] }} testID="workup-collateral">
      <Label>Collateral: whom to ask, what to read</Label>
      {now ? (
        <View style={{ flexDirection: "row", alignItems: "center", gap: space[2] }}>
          <Clock size={16} color={t.muted} />
          <T v="bodyStrong" num>{`${left} of ${c.budget} minutes left for collateral`}</T>
        </View>
      ) : null}
      {shown.map((s) => {
        const Icon = s.kind === "person" ? User : FileText;
        return s.text ? (
          <Stone key={s.id} style={{ gap: space[1] }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: space[2] }}>
              <Icon size={16} color={t.ink} />
              <T v="bodyStrong" style={{ flex: 1 }}>
                {s.opened ? s.who : `${s.who} (not opened)`}
              </T>
            </View>
            <T v="body">{s.text}</T>
            {s.why ? <T v="small" tone="muted">{`${s.yield !== null ? YIELD_WORD[s.yield] : ""} ${s.why}`.trim()}</T> : null}
          </Stone>
        ) : now ? (
          <Tile key={s.id} testID={`workup-coll-${s.id}`} text={`${s.label}, ${s.who} (${s.cost} min)`} disabled={pending || left < s.cost} state={left < s.cost ? "dim" : "idle"} onPress={() => act({ t: "w", k: "coll", id: s.id })} />
        ) : null;
      })}
    </View>
  );
}

/** What the family can still spend on tests. Nothing when the case has no budget. */
export function BudgetLine({ t }: { t: NonNullable<WorkupView["tests"]> }) {
  const c = useTheme();
  if (t.budget === null || t.budget === undefined) return null;
  const spent = t.spent ?? { rs: 0, days: 0 };
  const left = t.budget - spent.rs;
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={`${rupees(left)} of ${rupees(t.budget)} left for tests`} style={{ gap: space[1] }} testID="workup-budget">
      <View style={{ flexDirection: "row", alignItems: "center", gap: space[2], flexWrap: "wrap" }}>
        <IndianRupee size={16} color={c.muted} />
        <T v="bodyStrong" num>{`${rupees(left)} of ${rupees(t.budget)} left for tests`}</T>
      </View>
      {spent.days ? <T v="small" tone="muted">{`Last result in ${daysWord(spent.days)}`}</T> : null}
      <View style={{ height: 8, borderRadius: 4, backgroundColor: c.cardLine, overflow: "hidden" }}>
        <View style={{ width: `${Math.min(100, (spent.rs / (t.budget || 1)) * 100)}%`, height: "100%", backgroundColor: c.lime }} />
      </View>
    </View>
  );
}

/** One test's line before it is ordered: price and wait, only when the case has a budget. */
export function testLine(x: NonNullable<WorkupView["tests"]>["items"][number], t: NonNullable<WorkupView["tests"]>): string {
  if (t.budget === null || t.budget === undefined || !x.cost) return x.label;
  const left = t.budget - (t.spent?.rs ?? 0);
  return `${x.label} (${x.cost.rs ? rupees(x.cost.rs) : "no charge"}, result ${daysWord(x.cost.days)}${x.cost.rs > left ? ", more than is left" : ""})`;
}

/** Whether the family can still pay for this test (always, without a budget). */
export function canPay(x: NonNullable<WorkupView["tests"]>["items"][number], t: NonNullable<WorkupView["tests"]>): boolean {
  if (t.budget === null || t.budget === undefined || !x.cost) return true;
  return x.cost.rs <= t.budget - (t.spent?.rs ?? 0);
}

const PART_MAX = [
  ["Question order", "order", 6],
  ["Differential updates", "ddx", 12],
  ["Tests and collateral", "invest", 4],
  ["Safety", "safety", 8],
] as const;

/** The student's trail, and the consultant's path beside it when the case has one. */
export function InvestigationDebrief({ inv, reasoning }: { inv: InvestigationView; reasoning: { got: number; max: number; notes: string[] } | null | undefined }) {
  const c = useTheme();
  const d = inv.debrief;
  if (!d) return null;
  return (
    <View style={{ gap: space[5] }} testID="workup-reasoning">
      <View style={{ gap: space[2] }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" }}>
          <Label>Your reasoning</Label>
          {reasoning ? (
            <T v="h3" num accessibilityLabel={`Reasoning ${reasoning.got} out of ${reasoning.max}`}>
              {`${reasoning.got}/${reasoning.max}`}
            </T>
          ) : null}
        </View>
        <T v="small" tone="muted">
          A score of its own, not added to your points.
        </T>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>
          {PART_MAX.map(([label, k, max]) => (
            <View key={k} accessible accessibilityLabel={`${label}: ${d.parts[k]} of ${max}`} style={{ flexGrow: 1, flexBasis: "45%", padding: space[3], borderRadius: layout.radius, borderWidth: 1.5, borderColor: c.cardLine, gap: 2 }}>
              <T v="small">{label}</T>
              <T v="bodyStrong" num>{`${d.parts[k]}/${max}`}</T>
            </View>
          ))}
        </View>
        {reasoning?.notes.map((n, i) => (
          <T key={i} v="body">{`• ${n}`}</T>
        ))}
      </View>

      <View style={{ gap: space[2] }}>
        <Label>Your differential, step by step</Label>
        {inv.snaps.length ? (
          inv.snaps.map((s) => {
            const fit = d.fit.find((f) => f.at === s.at)?.fit;
            const path = d.path?.ddx.find((x) => x.at === s.at);
            return (
              <Stone key={s.at} style={{ gap: space[2] }} testID={`workup-snapdebrief-${s.at}`}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", gap: space[2], flexWrap: "wrap" }}>
                  <T v="bodyStrong">{s.label}</T>
                  {fit !== null && fit !== undefined ? <T v="small" num>{`Match ${Math.round(fit * 100)}%`}</T> : null}
                </View>
                <T v="small" tone="muted">
                  Yours
                </T>
                {s.items.map((x, i) => (
                  <T key={x.id} v="body">{`${i + 1}. ${x.name} (${confWord(x.c).toLowerCase()})`}</T>
                ))}
                {path ? (
                  <>
                    <T v="small" tone="muted">
                      The consultant
                    </T>
                    {path.ideal.map((x, i) => (
                      <T key={x.name} v="body">{`${i + 1}. ${x.name} (${confWord(x.c).toLowerCase()})`}</T>
                    ))}
                    <T v="small">{path.why}</T>
                  </>
                ) : null}
              </Stone>
            );
          })
        ) : (
          <T v="small" tone="muted">
            You did not commit a differential along the way.
          </T>
        )}
        {d.steps.map((x) => (
          <View key={x.from} style={{ padding: space[3], borderRadius: layout.radius, backgroundColor: x.move === "away" ? c.missBg : x.move === "toward" || x.move === "held" ? c.lime : c.cardLine }}>
            <T v="small" style={{ color: x.move === "toward" || x.move === "held" ? c.onLime : c.ink }}>{`${x.from} to ${x.to.toLowerCase()}: ${x.label}.`}</T>
          </View>
        ))}
      </View>

      {d.path ? (
        <View style={{ gap: space[3] }}>
          <Label>The consultant&apos;s path beside yours</Label>
          <PathBlock title="Key questions" rows={d.path.ask.ideal} yours={d.path.ask.yours} />
          <PathBlock title="Mental state" rows={d.path.mse.ideal} yours={d.path.mse.yours} />
          <PathBlock title="Tests" rows={d.path.tests.ideal} yours={d.path.tests.yours} />
        </View>
      ) : null}
    </View>
  );
}

function PathBlock({ title, rows, yours }: { title: string; rows: PathRow[]; yours: string[] }) {
  const c = useTheme();
  return (
    <Stone style={{ gap: space[2] }}>
      <T v="bodyStrong">{`${title}: ${rows.filter((r) => r.done).length} of ${rows.length} on the path`}</T>
      {rows.map((r, i) => (
        <View key={i} style={{ flexDirection: "row", gap: space[2] }} accessible accessibilityLabel={`${r.done ? "You did this" : "You missed this"}. ${r.label}. ${r.why}`}>
          {r.done ? <Check size={16} color={c.ink} /> : <X size={16} color={c.danger} />}
          <T v="small" style={{ flex: 1 }}>{`${r.label}. ${r.why}`}</T>
        </View>
      ))}
      {yours.length ? <T v="small" tone="muted">{`Your order: ${yours.join(", ")}.`}</T> : null}
    </Stone>
  );
}
