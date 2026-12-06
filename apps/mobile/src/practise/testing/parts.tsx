import { Check, ChevronDown, X } from "lucide-react-native";
import * as React from "react";
import { ScrollView, View } from "react-native";

import { Field as TextBox, Label, Stone, T, Tint } from "@/ds";
import { haptic } from "@/lib/haptics";
import { Enter, Press } from "@/motion";
import { fonts, layout, space, useTheme } from "@/theme";
import type { Choice, Client, Field, FieldGroup, FieldResult, Given, NormsTable, StepResult } from "./types";

/**
 * The Testing Lab's pieces on the phone: the client card, the form's fields
 * (a choice or a number), the result under each line once checked, the
 * norms tables and the tally. Nothing here marks anything: the server does.
 */

export type Values = Record<string, string>;

/** Turn what was typed or picked into what the server marks (numbers as numbers, empty as null). */
export const toGiven = (fields: Field[], values: Values): Record<string, Given> =>
  Object.fromEntries(
    fields.map((f) => {
      const v = (values[f.id] ?? "").trim();
      if (v === "") return [f.id, null];
      if (f.input.kind === "number") {
        const n = Number(v.replace(",", "."));
        return [f.id, Number.isFinite(n) ? n : v];
      }
      return [f.id, v];
    }),
  );

/** The client: who, where, the question asked and what was seen. */
export function ClientCard({ client }: { client: Client }) {
  return (
    <Tint>
      <T v="bodyStrong">
        {client.name}{" "}
        <T v="body" tone="muted">
          {client.age}
        </T>
      </T>
      <T v="small" tone="muted">
        {client.setting}
      </T>
      <T v="small">
        <T v="small" style={{ fontFamily: fonts.bold }}>
          Referral.{" "}
        </T>
        {client.referral}
      </T>
      <T v="small">
        <T v="small" style={{ fontFamily: fonts.bold }}>
          Seen in the session.{" "}
        </T>
        {client.observations}
      </T>
    </Tint>
  );
}

/** One choice: a full-width row for long words, a small pill for short ones. Picking gives a light tick. */
function Option({ text, on, locked, wide, onPress, testID }: { text: string; on: boolean; locked: boolean; wide: boolean; onPress: () => void; testID: string }) {
  const c = useTheme();
  return (
    <Press
      testID={testID}
      accessibilityRole="radio"
      accessibilityLabel={text}
      accessibilityState={{ selected: on, checked: on, disabled: locked }}
      disabled={locked}
      scale={0.98}
      onPress={() => {
        haptic.select();
        onPress();
      }}
      style={wide ? { alignSelf: "stretch" } : undefined}
      innerStyle={{ minHeight: layout.target, justifyContent: "center", paddingHorizontal: space[4], paddingVertical: space[2], borderRadius: wide ? layout.radius : 999, backgroundColor: on ? c.ink : c.card, borderWidth: 1.5, borderColor: on ? c.ink : c.fieldLine, opacity: locked && !on ? 0.55 : 1 }}
    >
      <T v={wide ? "body" : "bodyStrong"} style={{ color: on ? c.bg : c.ink }}>
        {text}
      </T>
    </Press>
  );
}

/** A set of choices, one picked. Long answers stack; short ones sit in a row. */
export function Choices({ options, value, onChange, locked, label, testID }: { options: Choice[]; value: string; onChange: (id: string) => void; locked: boolean; label: string; testID: string }) {
  const wide = options.some((o) => o.text.length > 18);
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={{ flexDirection: wide ? "column" : "row", flexWrap: "wrap", gap: space[2] }}>
      {options.map((o) => (
        <Option key={o.id} text={o.text} on={value === o.id} locked={locked} wide={wide} onPress={() => onChange(o.id)} testID={`${testID}-${o.id}`} />
      ))}
    </View>
  );
}

/** Right, or the keyed answer with the reason. Words and an icon, never colour alone. */
export function Verdict({ ok, wrong, right = "Right", why, testID }: { ok: boolean; /** What to say when it is not right ("Answer: 13"). */ wrong: string; /** What to say when it is ("Defensible"). */ right?: string; why?: string; testID?: string }) {
  const c = useTheme();
  return (
    <Enter kind="fade" testID={testID}>
      <View style={{ gap: space[1] }} accessibilityLiveRegion="polite">
        <View style={{ flexDirection: "row", alignItems: "center", gap: space[2] }}>
          {ok ? <Check size={16} color={c.ink} strokeWidth={3} /> : <X size={16} color={c.danger} strokeWidth={3} />}
          <T v="bodyStrong" tone={ok ? "ink" : "danger"}>
            {ok ? right : wrong}
          </T>
        </View>
        {why ? (
          <T v="small" tone="muted">
            {why}
          </T>
        ) : null}
      </View>
    </Enter>
  );
}

function FieldRow({ field, value, onChange, result, locked }: { field: Field; value: string; onChange: (v: string) => void; result?: FieldResult; locked: boolean }) {
  const c = useTheme();
  return (
    <View testID={`field-${field.id}`} style={{ gap: space[2], paddingVertical: space[3], borderTopWidth: 1, borderColor: c.hairline }}>
      {field.input.kind === "number" ? null : <T v="bodyStrong">{field.label}</T>}
      {field.shows ? (
        <View style={{ borderLeftWidth: 2, borderColor: c.fieldLine, paddingLeft: space[3] }}>
          <T v="small">{field.shows}</T>
        </View>
      ) : null}
      {field.note ? (
        <T v="small" tone="danger">
          {`On the form: ${field.note}`}
        </T>
      ) : null}
      {field.input.kind === "number" ? (
        <TextBox
          label={field.label}
          testID={`input-${field.id}`}
          value={value}
          editable={!locked}
          onChangeText={onChange}
          keyboardType={field.input.step && field.input.step < 1 ? "decimal-pad" : "number-pad"}
          returnKeyType="done"
          maxLength={8}
        />
      ) : (
        <Choices options={field.input.options} value={value} onChange={onChange} locked={locked} label={field.label} testID={`pick-${field.id}`} />
      )}
      {result ? <Verdict ok={result.ok} wrong={`Answer: ${result.answer}`} why={result.ok ? undefined : result.why} testID={`verdict-${field.id}`} /> : null}
    </View>
  );
}

/** Groups of fields with hairlines between them, and each line's result once checked. */
export function FieldSheet({ groups, values, onChange, result, locked }: { groups: FieldGroup[]; values: Values; onChange: (id: string, v: string) => void; result: StepResult | null; locked: boolean }) {
  const byId = React.useMemo(() => new Map((result?.rows ?? []).map((r) => [r.id, r])), [result]);
  return (
    <View style={{ gap: space[5] }}>
      {groups.map((g) => (
        <View key={g.title} style={{ gap: space[1] }}>
          <T v="h3" accessibilityRole="header">
            {g.title}
          </T>
          {g.fields.map((f) => (
            <FieldRow key={f.id} field={f} value={values[f.id] ?? ""} onChange={(v) => onChange(f.id, v)} result={byId.get(f.id)} locked={locked} />
          ))}
        </View>
      ))}
    </View>
  );
}

/** "11 of 12 right", and whether this try is the one kept. */
export function StepTally({ result, pass, testID = "tally" }: { result: { right: number; of: number; passed: boolean; practice?: boolean }; pass: string; testID?: string }) {
  return (
    <Enter kind="fade">
      <Stone testID={testID}>
        <View style={{ gap: space[1] }} accessibilityLiveRegion="polite">
          <T v="bodyStrong">{`${result.right} of ${result.of} right. ${result.passed ? pass : "Look at the lines marked above."}`}</T>
          {result.practice ? <Practice /> : null}
        </View>
      </Stone>
    </Enter>
  );
}

export function Practice() {
  return (
    <T v="small" tone="muted">
      Practice try. Your first result is the one kept.
    </T>
  );
}

export const PRACTICE_LINE = "Practice numbers. Not for real use.";

/** The norms tables. A wide table scrolls sideways inside its own box; the screen never does. */
export function NormsTables({ tables }: { tables: NormsTable[] }) {
  const c = useTheme();
  return (
    <View style={{ gap: space[5] }}>
      {tables.map((t) => (
        <View key={t.title} style={{ gap: space[2] }}>
          <T v="bodyStrong">{t.title}</T>
          {t.practice ? (
            <T v="small" tone="danger">
              {PRACTICE_LINE}
            </T>
          ) : null}
          <View style={{ borderRadius: layout.radius, borderWidth: 1.5, borderColor: c.fieldLine, overflow: "hidden" }}>
            <ScrollView horizontal keyboardShouldPersistTaps="handled" showsHorizontalScrollIndicator={false} accessibilityLabel={t.title}>
              <View>
                <View style={{ flexDirection: "row", backgroundColor: c.tint }}>
                  {t.columns.map((col) => (
                    <Cell key={col} head text={col} />
                  ))}
                </View>
                {t.rows.map((r, i) => (
                  <View key={i} style={{ flexDirection: "row", borderTopWidth: 1, borderColor: c.hairline }}>
                    {r.map((cell, j) => (
                      <Cell key={j} head={j === 0} text={cell} />
                    ))}
                  </View>
                ))}
              </View>
            </ScrollView>
          </View>
          {t.note ? (
            <T v="small" tone="muted">
              {t.note}
            </T>
          ) : null}
        </View>
      ))}
    </View>
  );
}

function Cell({ text, head }: { text: string; head?: boolean }) {
  return (
    <View style={{ minWidth: 92, maxWidth: 200, paddingHorizontal: space[3], paddingVertical: space[2] }}>
      <T v="small" num style={head ? { fontFamily: fonts.bold } : undefined}>
        {text}
      </T>
    </View>
  );
}

/** A part of the administration script that opens and closes. The first one starts open. */
export function Fold({ title, lines, open: start = false, testID }: { title: string; lines: string[]; open?: boolean; testID?: string }) {
  const c = useTheme();
  const [open, setOpen] = React.useState(start);
  return (
    <View style={{ borderTopWidth: 1, borderColor: c.hairline }}>
      <Press testID={testID} accessibilityRole="button" accessibilityLabel={title} accessibilityState={{ expanded: open }} onPress={() => setOpen((o) => !o)} scale={0.99} innerStyle={{ minHeight: layout.target + 8, flexDirection: "row", alignItems: "center", gap: space[3], paddingVertical: space[2] }}>
        <T v="bodyStrong" style={{ flex: 1 }}>
          {title}
        </T>
        <View style={{ transform: [{ rotate: open ? "180deg" : "0deg" }] }}>
          <ChevronDown size={18} color={c.muted} />
        </View>
      </Press>
      {open ? (
        <Enter kind="fade">
          <View style={{ gap: space[2], paddingBottom: space[4] }}>
            {lines.map((l) => (
              <View key={l} style={{ flexDirection: "row", gap: space[2] }}>
                <T v="body" tone="muted">
                  •
                </T>
                <T v="body" style={{ flex: 1 }}>
                  {l}
                </T>
              </View>
            ))}
          </View>
        </Enter>
      ) : null}
    </View>
  );
}

export { Label };
