import * as React from "react";
import { InputAccessoryView, Keyboard, Platform, TextInput, View, type TextInputProps, type ViewStyle } from "react-native";

import { haptic } from "@/lib/haptics";
import { prefs } from "@/lib/storage";
import { tapHeight } from "./button";
import { lifted, Row } from "./card";
import { Icon, type IconName } from "./icon";
import { useLook, useRoom, type Look } from "./look";
import { useReveal } from "./page";
import { Panel } from "./panel";
import { T } from "./text";
import { font, gutter, radius } from "./tokens";
import { Press } from "./touch";

export type FieldProps = {
  label: string;
  value: string;
  onChange: (text: string) => void;
  hint?: string;
  error?: string | null;
  help?: string;
  lines?: number;
  /** Typed words are kept under this name, also after a call or a closed app. Clear with `forgetField`. */
  keep?: string;
  type?: "text" | "email" | "phone" | "number" | "password";
  onDone?: () => void;
  doneWord?: TextInputProps["returnKeyType"];
  max?: number;
  /** The label is only for the screen reader. */
  bare?: boolean;
  auto?: boolean;
  off?: boolean;
  testID?: string;
  side?: React.ReactNode;
};
const KEEP = "vibha.next.typed.";
/** The words were sent: do not offer them again. */
export function forgetField(keep: string): void {
  void prefs.remove(KEEP + keep).catch(() => undefined);
}
/** The words did not arrive after all: they stand in the field again when it opens. Newer words there are never replaced. */
export async function keepField(keep: string, text: string): Promise<void> {
  try {
    if (!(await prefs.get(KEEP + keep))) await prefs.set(KEEP + keep, text);
  } catch {
    /* a full phone: the notice still tells it */
  }
}
const TYPES: Record<NonNullable<FieldProps["type"]>, Partial<TextInputProps>> = {
  text: {},
  email: { keyboardType: "email-address", autoCapitalize: "none", autoComplete: "email", autoCorrect: false },
  phone: { keyboardType: "phone-pad", autoComplete: "tel" },
  number: { keyboardType: "number-pad" },
  password: { secureTextEntry: true, autoCapitalize: "none", autoComplete: "current-password", autoCorrect: false },
};
const edgeOf = (l: Look) => l.c.edge;
const webInput = Platform.OS === "web" ? ({ outlineStyle: "none", minWidth: 0 } as object) : null;

/** Typing. The label stays above, a fault stands under it in words, and the field moves above the keyboard. */
export function Field({ label, value, onChange, hint, error, help, lines = 1, keep, type = "text", onDone, doneWord, max, bare, auto, off, testID, side }: FieldProps) {
  const l = useLook();
  const { c } = l;
  const reveal = useReveal();
  const [focus, setFocus] = React.useState(false);
  const input = React.useRef<React.ComponentRef<typeof TextInput>>(null);
  const set = React.useRef(onChange);
  React.useEffect(() => {
    set.current = onChange;
  });
  // What was typed before is put back once, and only into an empty field.
  const start = React.useRef(value);
  React.useEffect(() => {
    if (!keep) return;
    let live = true;
    void prefs
      .get(KEEP + keep)
      .then((t) => {
        if (live && t && !start.current) set.current(t);
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [keep]);
  const many = lines > 1;
  const size = Math.max(16, l.rem);
  // iPhone's number keys have no Done, and a long text has only a new line: a bar above the keys has it.
  const bar = React.useId();
  const needsBar = Platform.OS === "ios" && (many || type === "number" || type === "phone");
  return (
    <View style={{ gap: 5 }}>
      {bare ? null : <T v="bold">{label}</T>}
      {help && !error ? <T v="small">{help}</T> : null}
      <View style={{ flexDirection: "row", alignItems: "center", minHeight: 52, borderRadius: radius, backgroundColor: c.card, borderWidth: 2, borderColor: error ? c.brickword : focus ? c.word : edgeOf(l), opacity: off ? 0.5 : 1 }}>
        <TextInput
          ref={input}
          testID={testID}
          accessibilityLabel={label}
          accessibilityHint={error ?? help}
          value={value}
          editable={!off}
          autoFocus={auto}
          allowFontScaling={false}
          placeholder={hint}
          placeholderTextColor={c.soft}
          selectionColor={c.word}
          cursorColor={c.word}
          multiline={many}
          maxLength={max}
          returnKeyType={doneWord ?? (many ? undefined : "done")}
          onSubmitEditing={many ? undefined : onDone}
          onChangeText={(t) => {
            onChange(t);
            if (keep) void (t ? prefs.set(KEEP + keep, t) : prefs.remove(KEEP + keep)).catch(() => undefined);
          }}
          onFocus={() => {
            setFocus(true);
            // The keyboard needs a moment to say how high it is.
            setTimeout(() => reveal(input.current as never), 280);
          }}
          onBlur={() => setFocus(false)}
          style={[{ flex: 1, fontFamily: font.text, fontSize: size, lineHeight: many ? size * 1.35 : undefined, color: c.ink, paddingHorizontal: 12, paddingVertical: many ? 11 : 8, minHeight: many ? size * 1.35 * lines + 22 : 48, textAlignVertical: many ? "top" : "center", includeFontPadding: false }, webInput]}
          inputAccessoryViewID={needsBar ? bar : undefined}
          {...TYPES[type]}
        />
        {side}
      </View>
      {needsBar ? (
        <InputAccessoryView nativeID={bar} backgroundColor={c.card}>
          <View style={{ alignItems: "flex-end", paddingHorizontal: 8 }}>
            <Press
              onPress={() => {
                Keyboard.dismiss();
                if (!many) onDone?.();
              }}
              label="Done"
              style={{ justifyContent: "center", paddingHorizontal: 14 }}
            >
              <T v="bold" tone="word">
                Done
              </T>
            </Press>
          </View>
        </InputAccessoryView>
      ) : null}
      {error ? (
        <View style={{ flexDirection: "row", gap: 7, alignItems: "center" }} accessibilityLiveRegion="polite">
          <Icon name="warn" tone="problem" size="small" />
          <T v="small" tone="problem" flex style={{ fontFamily: font.medium }}>
            {error}
          </T>
        </View>
      ) : null}
      {max && value.length > max * 0.85 ? <T v="small">{`${max - value.length} letters left`}</T> : null}
    </View>
  );
}

/** Find in this list. The list answers while you type. */
export function Search({ value, onChange, hint = "Name", side, auto, testID = "search-field" }: { value: string; onChange: (t: string) => void; hint?: string; side?: React.ReactNode; auto?: boolean; testID?: string }) {
  const l = useLook();
  const { c } = l;
  return (
    <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
      <View style={[{ flex: 1, minWidth: 0, flexDirection: "row", alignItems: "center", minHeight: 52, borderRadius: radius, backgroundColor: c.card, paddingLeft: 14 }, lifted(l)]}>
        <Icon name="search" tone="soft" />
        <TextInput testID={testID} accessibilityLabel={`Search: ${hint}`} accessibilityRole="search" value={value} onChangeText={onChange} autoFocus={auto} allowFontScaling={false} autoCorrect={false} placeholder={hint} placeholderTextColor={c.soft} selectionColor={c.word} returnKeyType="search" style={[{ flex: 1, fontFamily: font.text, fontSize: Math.max(16, l.rem), color: c.ink, paddingHorizontal: 10, minHeight: 50, includeFontPadding: false }, webInput]} />
        {value ? (
          <Press onPress={() => onChange("")} label="Clear" testID="search-clear" style={{ alignItems: "center", justifyContent: "center" }}>
            <Icon name="cross" tone="soft" size="small" />
          </Press>
        ) : null}
      </View>
      {side}
    </View>
  );
}

/** Opens the filter panel. The number says how many are switched on. */
export function FilterButton({ on = 0, onPress, testID = "filter" }: { on?: number; onPress: () => void; testID?: string }) {
  const l = useLook();
  const { c } = l;
  return (
    <Press onPress={onPress} label={on ? `Filter, ${on} on` : "Filter"} testID={testID} style={{ width: 52, minHeight: 52, borderRadius: radius, alignItems: "center", justifyContent: "center", backgroundColor: on ? c.blue : c.card, ...lifted(l) }}>
      <Icon name="filter" colour={on ? "#ffffff" : c.word} />
      {on ? (
        <View style={{ position: "absolute", right: -5, top: -5, minWidth: 22, height: 22, borderRadius: 6, paddingHorizontal: 4, backgroundColor: c.page, borderWidth: 2, borderColor: c.blue, alignItems: "center", justifyContent: "center" }}>
          <T tone="word" style={{ fontFamily: font.bold, fontSize: 13, lineHeight: 16 }}>
            {String(on)}
          </T>
        </View>
      ) : null}
    </Press>
  );
}

/** The one line after a filter: Showing Cohort 2, evening. */
export function Showing({ children, onClear, testID = "showing" }: { children: string; onClear?: () => void; testID?: string }) {
  return (
    <View testID={testID} style={{ flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: 2, minHeight: 44 }} accessibilityLiveRegion="polite">
      <T v="lead" tone="soft" flex>
        {children}
      </T>
      {onClear ? (
        <Press onPress={onClear} label="Show all" testID="showing-clear" style={{ justifyContent: "center", paddingHorizontal: 8 }}>
          <T v="bold" tone="word">
            Show all
          </T>
        </Press>
      ) : null}
    </View>
  );
}

/** Looks like a field and opens a panel. */
export function Opener({ label, words, empty, icon = "down", onPress, error, testID, off }: { label: string; words?: string | null; empty: string; icon?: IconName; onPress: () => void; error?: string | null; testID?: string; off?: boolean }) {
  const l = useLook();
  const { c } = l;
  return (
    <View style={{ gap: 5 }}>
      <T v="bold">{label}</T>
      <Press onPress={onPress} off={off} label={`${label}: ${words ?? empty}`} testID={testID} style={{ flexDirection: "row", alignItems: "center", gap: 10, minHeight: 52, borderRadius: radius, backgroundColor: c.card, borderWidth: 2, borderColor: error ? c.brickword : edgeOf(l), paddingHorizontal: 12, paddingVertical: 8, opacity: off ? 0.5 : 1 }}>
        <T flex tone={words ? "ink" : "soft"}>
          {words ?? empty}
        </T>
        <Icon name={icon} tone="word" size={icon === "down" ? "small" : "normal"} />
      </Press>
      {error ? (
        <T v="small" tone="problem">
          {error}
        </T>
      ) : null}
    </View>
  );
}

export type Option = { id: string; title: string; sub?: string; icon?: IconName };
/** One of many, in a panel. More than nine get a search. */
export function Picker({ label, value, options, onChange, empty = "Choose", title, error, testID, off }: { label: string; value: string | null; options: Option[]; onChange: (id: string) => void; empty?: string; title?: string; error?: string | null; testID?: string; off?: boolean }) {
  const [open, setOpen] = React.useState(false);
  const [q, setQ] = React.useState("");
  const find = q.trim().toLowerCase();
  const list = find ? options.filter((o) => `${o.title} ${o.sub ?? ""}`.toLowerCase().includes(find)) : options;
  const close = () => {
    setOpen(false);
    setQ("");
  };
  const pick = (id: string) => {
    haptic.select();
    onChange(id);
    close();
  };
  return (
    <>
      <Opener label={label} words={options.find((o) => o.id === value)?.title} empty={empty} onPress={() => setOpen(true)} error={error} testID={testID} off={off} />
      <Panel open={open} onClose={close} title={title ?? label}>
        {options.length > 9 ? <Search value={q} onChange={setQ} hint={label} /> : null}
        {list.map((o) => (
          <Row key={o.id} title={o.title} sub={o.sub} icon={o.icon} picked={o.id === value} testID={testID ? `${testID}-${o.id}` : undefined} onPress={() => pick(o.id)} />
        ))}
        {!list.length ? <T tone="soft">{`Nothing is called ${q}`}</T> : null}
      </Panel>
    </>
  );
}

export type ChoicesProps = { items: string[]; /** The one picked, or with several right answers all that are picked. */ on: number | number[] | null; onChange?: (i: number) => void; /** The right one, or all right ones: shows the result. */ right?: number | number[] | null; label?: string; testID?: string };
/** Answers A, B, C, one below another, as in an exam. */
export function Choices({ items, on, onChange, right = null, label = "Answers", testID }: ChoicesProps) {
  const l = useLook();
  const { c, fit } = l;
  const over = right !== null;
  const many = Array.isArray(on);
  const has = (v: number | number[] | null, i: number) => (Array.isArray(v) ? v.includes(i) : v === i);
  return (
    <View style={{ gap: fit === "tight" ? 7 : 8 }} accessibilityRole={many ? undefined : "radiogroup"} accessibilityLabel={label} testID={testID}>
      {items.map((t, i) => {
        const mine = has(on, i);
        const good = over && has(right, i);
        const bad = over && mine && !good;
        const back = good ? c.leafbg : bad ? c.brickbg : mine ? c.tint : c.card;
        const edge = good ? c.leaf : bad ? c.brickword : mine ? c.word : back;
        const letter = String.fromCharCode(65 + (i % 26));
        const press = () => {
          haptic.select();
          onChange?.(i);
        };
        return (
          <View key={i} style={[{ borderRadius: radius, backgroundColor: back }, lifted(l)]}>
            <Press role={many ? "checkbox" : "radio"} label={`${letter}. ${t}${good ? ". Right" : bad ? ". Your answer, not right" : ""}`} state={{ checked: mine }} off={over} testID={testID ? `${testID}-${i}` : undefined} onPress={press} style={{ flexDirection: "row", alignItems: "center", gap: 14, minHeight: 54, paddingVertical: 6, paddingLeft: 6, paddingRight: 12, borderRadius: radius, borderWidth: 2.5, borderColor: edge }}>
              <View style={{ width: 38, height: 38, borderRadius: 6, alignItems: "center", justifyContent: "center", backgroundColor: good ? c.leaf : bad ? c.brick : mine ? c.blue : c.rest }}>
                {good || bad ? <Icon name={good ? "check" : "cross"} size="small" colour={good && c.dark ? "#10131f" : "#ffffff"} /> : <T style={{ fontFamily: font.bold, fontSize: 18, lineHeight: 22, color: mine ? "#ffffff" : c.ink }}>{letter}</T>}
              </View>
              <T v="bold" flex>
                {t}
              </T>
            </Press>
          </View>
        );
      })}
    </View>
  );
}

/** A square that can be ticked, with its words. */
export function Tick({ on, title, sub, onPress, lead, testID, off }: { on: boolean; title: string; sub?: string; onPress?: () => void; lead?: React.ReactNode; testID?: string; off?: boolean }) {
  const l = useLook();
  const { c } = l;
  const box = Math.round(l.grow(16, 0.7));
  const press = () => {
    haptic.select();
    onPress?.();
  };
  return (
    <Press onPress={press} off={off} role="checkbox" label={sub ? `${title}, ${sub}` : title} state={{ checked: on }} testID={testID} style={{ flexDirection: "row", alignItems: "center", gap: 12, minHeight: tapHeight(l), paddingVertical: 6, paddingHorizontal: 12, borderRadius: radius, backgroundColor: c.card, opacity: off ? 0.5 : 1 }}>
      <View style={{ width: box, height: box, borderRadius: 5, borderWidth: on ? 0 : 2, borderColor: l.dark ? "#7f88a6" : "#6d7386", backgroundColor: on ? c.leaf : "transparent", alignItems: "center", justifyContent: "center" }}>{on ? <Icon name="check" size="small" colour={c.card} /> : null}</View>
      {lead}
      <View style={{ flex: 1, minWidth: 0 }}>
        <T v={sub ? "bold" : "lead"} tone="ink">
          {title}
        </T>
        {sub ? (
          <T v="small" tone="soft">
            {sub}
          </T>
        ) : null}
      </View>
    </Press>
  );
}

export type TickItem = { id: string; title: string; sub?: string; lead?: React.ReactNode; off?: boolean };
/** Pick many. `all` puts one row on top for everybody. */
export function Ticks({ items, on, onChange, all, testID }: { items: TickItem[]; on: string[]; onChange: (ids: string[]) => void; all?: string; testID?: string }) {
  const can = items.filter((i) => !i.off);
  const every = can.length > 0 && can.every((i) => on.includes(i.id));
  return (
    <View style={{ gap: 6 }} testID={testID}>
      {all && can.length > 1 ? <Tick on={every} title={every ? "Pick nobody" : all} onPress={() => onChange(every ? [] : can.map((i) => i.id))} testID={testID ? `${testID}-all` : undefined} /> : null}
      {items.map((i) => (
        <Tick key={i.id} on={on.includes(i.id)} title={i.title} sub={i.sub} lead={i.lead} off={i.off} onPress={() => onChange(on.includes(i.id) ? on.filter((x) => x !== i.id) : [...on, i.id])} testID={testID ? `${testID}-${i.id}` : undefined} />
      ))}
    </View>
  );
}

/** Names already picked. Press one to take it out. */
export function Chips({ items, onRemove, onAdd, addWord = "Add", testID }: { items: { id: string; title: string }[]; onRemove?: (id: string) => void; onAdd?: () => void; addWord?: string; testID?: string }) {
  const { c } = useLook();
  const room = useRoom();
  const [open, setOpen] = React.useState(false);
  // Six names say enough; the rest behind one word, so a message to 40 people keeps its page short.
  const short = !open && items.length > 7;
  const shown = short ? items.slice(0, 6) : items;
  const face: ViewStyle = { flexDirection: "row", alignItems: "center", gap: 6, minHeight: 44, paddingVertical: 5, paddingLeft: 12, paddingRight: 10, borderRadius: radius, backgroundColor: c.tint, maxWidth: room };
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }} testID={testID}>
      {shown.map((i) => (
        <Press key={i.id} onPress={() => onRemove?.(i.id)} off={!onRemove} label={onRemove ? `Take out ${i.title}` : i.title} style={face}>
          <T v="bold" tone="word" style={{ flexShrink: 1 }}>
            {i.title}
          </T>
          {onRemove ? <Icon name="cross" tone="word" size="small" /> : null}
        </Press>
      ))}
      {short ? (
        <Press onPress={() => setOpen(true)} label={`Show ${items.length - 6} more`} style={{ ...face, backgroundColor: c.rest }}>
          <T v="bold" tone="ink">{`${items.length - 6} more`}</T>
        </Press>
      ) : null}
      {onAdd ? (
        <Press onPress={onAdd} label={addWord} testID={testID ? `${testID}-add` : undefined} style={{ ...face, backgroundColor: "transparent", borderWidth: 2, borderColor: c.word }}>
          <Icon name="plus" tone="word" size="small" />
          <T v="bold" tone="word">
            {addWord}
          </T>
        </Press>
      ) : null}
    </View>
  );
}

/** A small number with a step down and up. */
export function Counter({ label, value, min = 0, max = 99, onChange, sub, testID }: { label: string; value: number; min?: number; max?: number; onChange: (n: number) => void; sub?: string; testID?: string }) {
  const l = useLook();
  const { c } = l;
  const under = useRoom() < 15 * l.rem;
  const to = (n: number) => {
    haptic.select();
    onChange(Math.min(max, Math.max(min, n)));
  };
  const step = (by: 1 | -1) => {
    const off = by < 0 ? value <= min : value >= max;
    return (
      <Press onPress={() => to(value + by)} off={off} label={`${by < 0 ? "Less" : "More"}: ${label}`} testID={testID ? `${testID}-${by < 0 ? "less" : "more"}` : undefined} style={{ width: 52, minHeight: 52, borderRadius: radius, alignItems: "center", justifyContent: "center", backgroundColor: c.tint, opacity: off ? 0.4 : 1 }}>
        <Icon name={by < 0 ? "minus" : "plus"} tone="word" size="small" />
      </Press>
    );
  };
  return (
    <View testID={testID} style={[{ flexDirection: under ? "column" : "row", alignItems: under ? "flex-start" : "center", gap: 10, backgroundColor: c.card, borderRadius: radius, padding: 10, paddingLeft: gutter }, lifted(l)]}>
      <View style={under ? null : { flex: 1 }}>
        <T v="bold">{label}</T>
        {sub ? <T v="small">{sub}</T> : null}
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
        {step(-1)}
        <T v="num" center style={{ minWidth: 48 }} accessibilityLabel={`${label}: ${value}`} accessibilityLiveRegion="polite">
          {String(value)}
        </T>
        {step(1)}
      </View>
    </View>
  );
}
