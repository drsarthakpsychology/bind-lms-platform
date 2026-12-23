import * as React from "react";
import { View } from "react-native";

import type { SmartAnswer, SmartItem } from "@/api/contract";
import { T } from "@/ds";
import { Rich } from "@/study/rich";
import { space } from "@/theme";
import { AnswerRow, letter, Story, Tile } from "../parts";

/**
 * The five kinds of quiz question, on the phone: pick one, true or false,
 * match two lists, put steps in order, sort into two groups. The question
 * has no key; the draft answer is the student's own until Check sends it.
 */

export type Draft = { option?: number; value?: boolean; pairs?: Record<string, number>; sel?: number | null; order?: number[]; placed?: Record<string, 0 | 1> };
export const EMPTY_DRAFT: Draft = {};

/** The answer to send, or null while the question is not finished. Pure, so it is tested. */
export function answerOf(item: SmartItem, d: Draft): SmartAnswer | null {
  switch (item.kind) {
    case "mcq":
      return typeof d.option === "number" ? { kind: "mcq", option: d.option } : null;
    case "tf":
      return typeof d.value === "boolean" ? { kind: "tf", value: d.value } : null;
    case "match": {
      const pairs = d.pairs ?? {};
      return item.left.every((l) => typeof pairs[String(l.id)] === "number") ? { kind: "match", pairs } : null;
    }
    case "order":
      return (d.order?.length ?? 0) === item.steps.length ? { kind: "order", order: d.order! } : null;
    case "sort": {
      const placed = d.placed ?? {};
      return item.items.every((x) => placed[String(x.id)] === 0 || placed[String(x.id)] === 1) ? { kind: "sort", placed } : null;
    }
  }
}

/** The line over the answers: what to do with this kind. */
export function askLine(item: SmartItem): string {
  switch (item.kind) {
    case "mcq":
      return item.prompt;
    case "tf":
      return item.statement;
    default:
      return item.prompt;
  }
}

type Props = { item: SmartItem; draft: Draft; onDraft: (d: Draft) => void; locked: boolean; verdict: { correct: boolean; answer: string; groups?: Record<string, 0 | 1> } | null };

export function SmartItemView({ item, draft, onDraft, locked, verdict }: Props) {
  return (
    <View style={{ gap: space[4] }}>
      {item.kind === "mcq" && item.vignette ? (
        <Story kicker="Read this">
          <Rich text={item.vignette} v="reading" />
        </Story>
      ) : null}
      <Rich text={item.kind === "tf" ? item.statement : item.prompt} v="h3" />
      {item.kind === "mcq" ? <Mcq item={item} draft={draft} onDraft={onDraft} locked={locked} verdict={verdict} /> : null}
      {item.kind === "tf" ? <TrueFalse draft={draft} onDraft={onDraft} locked={locked} verdict={verdict} /> : null}
      {item.kind === "match" ? <Match item={item} draft={draft} onDraft={onDraft} locked={locked} /> : null}
      {item.kind === "order" ? <Order item={item} draft={draft} onDraft={onDraft} locked={locked} /> : null}
      {item.kind === "sort" ? <Sort item={item} draft={draft} onDraft={onDraft} locked={locked} groups={verdict?.groups} /> : null}
    </View>
  );
}

function Mcq({ item, draft, onDraft, locked, verdict }: { item: Extract<SmartItem, { kind: "mcq" }>; draft: Draft; onDraft: (d: Draft) => void; locked: boolean; verdict: Props["verdict"] }) {
  const pick = React.useCallback((i: number) => onDraft({ option: item.options[i]!.id }), [item, onDraft]);
  return (
    <View style={{ gap: space[2] }} accessibilityRole="radiogroup">
      {item.options.map((o, i) => {
        const mine = draft.option === o.id;
        const right = !!verdict && o.text === verdict.answer;
        const state = verdict ? (right ? "right" : mine ? "wrong" : "idle") : mine ? "picked" : "idle";
        return <AnswerRow key={o.id} index={i} text={o.text} state={state} onPick={pick} disabled={locked} testID={`smart-option-${i}`} />;
      })}
    </View>
  );
}

function TrueFalse({ draft, onDraft, locked, verdict }: { draft: Draft; onDraft: (d: Draft) => void; locked: boolean; verdict: Props["verdict"] }) {
  return (
    <View style={{ flexDirection: "row", gap: space[3] }}>
      {[true, false].map((v) => {
        const word = v ? "True" : "False";
        const mine = draft.value === v;
        const state = verdict ? (verdict.answer === word ? "right" : mine ? "wrong" : "dim") : mine ? "on" : "idle";
        return (
          <View key={word} style={{ flex: 1 }}>
            <Tile text={word} state={state} disabled={locked} onPress={() => onDraft({ value: v })} testID={`smart-tf-${v ? "true" : "false"}`} />
          </View>
        );
      })}
    </View>
  );
}

/** Tap a term on the left, then its match on the right. Tap a matched term to undo it. */
function Match({ item, draft, onDraft, locked }: { item: Extract<SmartItem, { kind: "match" }>; draft: Draft; onDraft: (d: Draft) => void; locked: boolean }) {
  const pairs = draft.pairs ?? {};
  const sel = draft.sel ?? null;
  const leftOf = (rightId: number) => item.left.find((l) => pairs[String(l.id)] === rightId);
  return (
    <View style={{ gap: space[3] }}>
      <T v="small" tone="muted">
        Tap a term, then its match.
      </T>
      <View style={{ gap: space[2] }}>
        {item.left.map((l, i) => {
          const done = typeof pairs[String(l.id)] === "number";
          return (
            <Tile
              key={l.id}
              text={`${letter(i)}. ${l.text}`}
              state={sel === l.id ? "on" : done ? "dim" : "idle"}
              disabled={locked}
              testID={`smart-left-${i}`}
              onPress={() => {
                if (done) {
                  const next = { ...pairs };
                  delete next[String(l.id)];
                  onDraft({ ...draft, pairs: next, sel: l.id });
                } else onDraft({ ...draft, sel: sel === l.id ? null : l.id });
              }}
            />
          );
        })}
      </View>
      <View style={{ gap: space[2] }}>
        {item.right.map((r, k) => {
          const by = leftOf(r.id);
          const at = by ? item.left.indexOf(by) : -1;
          return (
            <Tile
              key={r.id}
              text={by ? `${letter(at)}: ${r.text}` : r.text}
              accessibilityLabel={by ? `${r.text}, matched with ${by.text}` : r.text}
              state={by ? "on" : "idle"}
              disabled={locked || (sel === null && !by)}
              testID={`smart-right-${k}`}
              onPress={() => {
                if (sel === null) return;
                const next = { ...pairs };
                for (const [lk, rv] of Object.entries(next)) if (rv === r.id) delete next[lk];
                next[String(sel)] = r.id;
                onDraft({ ...draft, pairs: next, sel: null });
              }}
            />
          );
        })}
      </View>
    </View>
  );
}

/** Tap the steps in order; tap a placed step to take it back. */
function Order({ item, draft, onDraft, locked }: { item: Extract<SmartItem, { kind: "order" }>; draft: Draft; onDraft: (d: Draft) => void; locked: boolean }) {
  const order = draft.order ?? [];
  const text = (id: number) => item.steps.find((s) => s.id === id)?.text ?? "";
  return (
    <View style={{ gap: space[3] }}>
      <View style={{ gap: space[2] }}>
        {order.map((id, k) => (
          <Tile key={id} text={`${k + 1}. ${text(id)}`} state="on" disabled={locked} testID={`smart-placed-${k}`} onPress={() => onDraft({ order: order.filter((x) => x !== id) })} />
        ))}
      </View>
      {!locked ? (
        <View style={{ gap: space[2] }}>
          {order.length < item.steps.length ? (
            <T v="small" tone="muted">
              {order.length ? "What comes next?" : "What comes first?"}
            </T>
          ) : null}
          {item.steps
            .filter((s) => !order.includes(s.id))
            .map((s) => (
              <Tile key={s.id} text={s.text} testID={`smart-step-${s.id}`} onPress={() => onDraft({ order: [...order, s.id] })} />
            ))}
        </View>
      ) : null}
    </View>
  );
}

/** How one group button of a sorting line looks, before and after the check. */
export function sortState(placed: number | undefined, right: number | undefined, k: number): "idle" | "on" | "right" | "wrong" | "dim" {
  if (right === undefined) return placed === k ? "on" : "idle";
  return k === right ? "right" : k === placed ? "wrong" : "dim";
}

/** Each line goes in one of two groups. After the check, every line shows if it was put right and where it belongs. */
function Sort({ item, draft, onDraft, locked, groups }: { item: Extract<SmartItem, { kind: "sort" }>; draft: Draft; onDraft: (d: Draft) => void; locked: boolean; groups?: Record<string, 0 | 1> }) {
  const placed = draft.placed ?? {};
  return (
    <View style={{ gap: space[3] }}>
      {item.items.map((x) => (
        <View key={x.id} style={{ gap: space[2] }}>
          <T v="bodyStrong">{groups ? `${placed[String(x.id)] === groups[String(x.id)] ? "✓" : "✗"} ${x.text}` : x.text}</T>
          <View style={{ flexDirection: "row", gap: space[2] }}>
            {item.buckets.map((b, k) => (
              <View key={b} style={{ flex: 1 }}>
                <Tile text={b} lines={2} state={sortState(placed[String(x.id)], groups?.[String(x.id)], k)} disabled={locked} testID={`smart-sort-${x.id}-${k}`} onPress={() => onDraft({ placed: { ...placed, [String(x.id)]: k as 0 | 1 } })} />
              </View>
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}
