import { Check as CheckIcon, FileText, Minus, Plus } from "lucide-react-native";
import * as React from "react";
import { Pressable, TextInput, View, type TextInputProps } from "react-native";

import { DateField } from "@/admin/date-field";
import { Button, Sheet, T } from "@/ds";
import { haptic } from "@/lib/haptics";
import { Enter, Press } from "@/motion";
import { layout, space, type as scale, useTheme } from "@/theme";
import { joinPhone, PHONE_CODES, splitPhone } from "./phone";

/**
 * The form kit, native: the website's src/components/forms/kit.tsx. One of each
 * question, controlled (value in, onChange out), the error under it, big enough
 * for a thumb. For a whole form with steps, a draft and a check screen use
 * KitForm (./kit-form) with question definitions (./fields).
 */
export type Common = { label: string; required?: boolean; help?: string; error?: string | null; /** One question fills the screen: bigger words. */ big?: boolean; testID?: string };

export function Shell({ label, required, help, error, big, children }: Common & { children: React.ReactNode }) {
  return (
    <View style={{ gap: space[3] }}>
      <View style={{ gap: space[1] }}>
        <T v={big ? "h1" : "h2"} accessibilityLabel={`${label}${required ? ", required" : ", optional"}`}>
          {label}
          {required ? null : (
            <T v="small" tone="muted">
              {" "}
              (optional)
            </T>
          )}
        </T>
        {help ? (
          <T v="small" tone="muted">
            {help}
          </T>
        ) : null}
      </View>
      {children}
      {error ? (
        <T v="small" tone="danger" accessibilityLiveRegion="polite">
          {error}
        </T>
      ) : null}
    </View>
  );
}

type Str = Common & { value: string; onChange: (v: string) => void; onBlur?: () => void };

function Box({ label, error, help, area, style, onBlur, ...rest }: { label: string; error?: string | null; help?: string; area?: boolean } & TextInputProps) {
  const c = useTheme();
  const [focus, setFocus] = React.useState(false);
  return (
    <TextInput
      accessibilityLabel={label}
      accessibilityHint={error ?? help}
      placeholderTextColor={c.faint}
      selectionColor={c.accent}
      cursorColor={c.link}
      keyboardAppearance={c.dark ? "dark" : "light"}
      multiline={area}
      textAlignVertical={area ? "top" : "center"}
      maxFontSizeMultiplier={1.4}
      {...rest}
      onFocus={() => setFocus(true)}
      onBlur={(e) => {
        setFocus(false);
        onBlur?.(e);
      }}
      style={[scale.body, { fontSize: 18, lineHeight: area ? 26 : undefined, minHeight: area ? 140 : 56, paddingHorizontal: space[4], paddingVertical: area ? space[3] : 0, borderRadius: layout.radius, borderWidth: focus ? 2 : 1.5, borderColor: error ? c.danger : focus ? c.link : c.fieldLine, backgroundColor: c.card, color: c.ink }, style]}
    />
  );
}

export function TextQ({ value, onChange, onBlur, input, area, ...p }: Str & { input?: TextInputProps; area?: boolean }) {
  return (
    <Shell {...p}>
      <Box label={p.label} error={p.error} help={p.help} area={area} value={value} onChangeText={onChange} onBlur={onBlur} maxLength={area ? 5000 : 500} testID={p.testID} {...input} />
    </Shell>
  );
}

/** Choices as whole rows; `many` for tick boxes. Two short answers sit side by side. */
export function ChoiceQ({ value, onPick, options, many, names, notes, ...p }: Common & { /** Words for answers that are ids. */ names?: Readonly<Record<string, string>>; /** A small line under an answer. */ notes?: Readonly<Record<string, string>>; value: readonly string[]; onPick: (o: string) => void; options: readonly string[]; many?: boolean }) {
  const c = useTheme();
  const pair = options.length === 2 && !notes && options.every((o) => (names?.[o] ?? o).length <= 8);
  return (
    <Shell {...p} help={p.help ?? (many ? "Pick all that apply." : undefined)}>
      <View accessibilityRole={many ? undefined : "radiogroup"} style={{ gap: space[2], flexDirection: pair ? "row" : "column" }}>
        {options.map((o) => {
          const on = value.includes(o);
          return (
            <Press
              key={o}
              testID={p.testID ? `${p.testID}-${o}` : undefined}
              accessibilityRole={many ? "checkbox" : "radio"}
              accessibilityState={many ? { checked: on } : { selected: on }}
              accessibilityLabel={[names?.[o] ?? o, notes?.[o]].filter(Boolean).join(", ")}
              onPress={() => {
                haptic.select();
                onPick(o);
              }}
              scale={0.98}
              style={pair ? { flex: 1 } : undefined}
              innerStyle={{ minHeight: 56, flexDirection: "row", alignItems: "center", gap: space[3], paddingHorizontal: space[4], paddingVertical: space[3], borderRadius: layout.radius, borderWidth: on ? 2 : 1.5, borderColor: on ? c.link : c.fieldLine, backgroundColor: c.card }}
            >
              <View style={{ width: 24, height: 24, borderRadius: many ? 6 : 12, borderWidth: on ? 0 : 2, borderColor: c.fieldLine, backgroundColor: on ? c.link : "transparent", alignItems: "center", justifyContent: "center" }}>{on ? <CheckIcon size={16} strokeWidth={3} color={c.card} /> : null}</View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <T v={on ? "bodyStrong" : "body"}>{names?.[o] ?? o}</T>
                {notes?.[o] ? (
                  <T v="small" tone="muted" num>
                    {notes[o]}
                  </T>
                ) : null}
              </View>
            </Press>
          );
        })}
      </View>
    </Shell>
  );
}

/** A long list of answers, picked in a sheet. */
export function ListQ({ value, onChange, options, ...p }: Str & { options: readonly string[] }) {
  const [open, setOpen] = React.useState(false);
  return (
    <Shell {...p}>
      <Opener label={p.label} text={value || "Pick one"} onPress={() => setOpen(true)} testID={p.testID} />
      <Sheet open={open} onClose={() => setOpen(false)} title={p.label}>
        <ChoiceQ
          label=""
          required
          value={[value]}
          options={options}
          testID={p.testID}
          onPick={(o) => {
            onChange(o);
            setOpen(false);
          }}
        />
      </Sheet>
    </Shell>
  );
}

function Opener({ label, text, onPress, testID, width }: { label: string; text: string; onPress: () => void; testID?: string; width?: number }) {
  const c = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${label}: ${text}`} onPress={onPress} testID={testID} style={{ minHeight: 56, width, justifyContent: "center", paddingHorizontal: space[4], borderRadius: layout.radius, borderWidth: 1.5, borderColor: c.fieldLine, backgroundColor: c.card }}>
      <T>{text}</T>
    </Pressable>
  );
}

export function PhoneQ({ value, onChange, onBlur, ...p }: Str) {
  const now = splitPhone(value);
  const [picked, setPicked] = React.useState("91");
  const [open, setOpen] = React.useState(false);
  const code = value ? now.code : picked;
  const names = PHONE_CODES.map((c) => `+${c.code} ${c.name}`);
  return (
    <Shell {...p}>
      <View style={{ flexDirection: "row", gap: space[2] }}>
        <Opener label="Country code" text={code ? `+${code}` : "Other"} onPress={() => setOpen(true)} width={92} />
        <View style={{ flex: 1 }}>
          <Box
            label={p.label}
            error={p.error}
            help={p.help}
            value={now.number}
            onChangeText={(t) => {
              const next = joinPhone(code, t);
              if (next) setPicked(splitPhone(next).code);
              onChange(next);
            }}
            onBlur={onBlur}
            keyboardType="phone-pad"
            autoComplete="tel"
            textContentType="telephoneNumber"
            maxLength={24}
            testID={p.testID}
          />
        </View>
      </View>
      <Sheet open={open} onClose={() => setOpen(false)} title="Country code">
        <ChoiceQ
          label=""
          required
          value={[names[PHONE_CODES.findIndex((c) => c.code === code)] ?? "Another country"]}
          options={[...names, "Another country"]}
          onPick={(o) => {
            const next = PHONE_CODES[names.indexOf(o)]?.code ?? "";
            setPicked(next);
            onChange(next === "" ? "+" : joinPhone(next, code === "" ? "" : now.number));
            setOpen(false);
          }}
        />
      </Sheet>
    </Shell>
  );
}

export function StepperQ({ value, onChange, min = 0, max = 99, ...p }: Str & { min?: number; max?: number }) {
  const c = useTheme();
  const n = /^\d+$/.test(value) ? Number(value) : null;
  const step = (to: number, word: string, Icon: typeof Plus, off: boolean) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${word}: ${p.label}`}
      accessibilityState={{ disabled: off }}
      disabled={off}
      onPress={() => {
        haptic.select();
        onChange(String(Math.max(min, Math.min(max, to))));
      }}
      testID={p.testID ? `${p.testID}-${word === "One more" ? "more" : "less"}` : undefined}
      style={{ width: 56, height: 56, borderRadius: layout.radius, borderWidth: 1.5, borderColor: c.fieldLine, backgroundColor: c.card, alignItems: "center", justifyContent: "center", opacity: off ? 0.4 : 1 }}
    >
      <Icon size={22} color={c.ink} />
    </Pressable>
  );
  return (
    <Shell {...p}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space[4] }}>
        {step((n ?? min) - 1, "One less", Minus, n === null || n <= min)}
        <T v="h1" num accessibilityLiveRegion="polite" style={{ minWidth: 48, textAlign: "center" }}>
          {n === null ? "-" : String(n)}
        </T>
        {step(n === null ? Math.max(min, 1) : n + 1, "One more", Plus, n !== null && n >= max)}
      </View>
    </Shell>
  );
}

const pad = (n: number) => String(n).padStart(2, "0");

/** A time as people say it: hour, minutes, am or pm. The value stays "HH:MM" (24 hour). Unfinished reads as empty. */
export function TimeQ({ value, onChange, onBlur, ...p }: Str) {
  const m = /^(\d\d):(\d\d)$/.exec(value);
  const h24 = m ? Number(m[1]) : null;
  const [hour, setHour] = React.useState(h24 === null ? "" : String(h24 % 12 || 12));
  const [min, setMin] = React.useState<string>(m?.[2] ?? "");
  const [half, setHalf] = React.useState<"am" | "pm">(h24 !== null && h24 >= 12 ? "pm" : "am");
  function put(h: string, mm: string, x: "am" | "pm") {
    setHour(h);
    setMin(mm);
    setHalf(x);
    if (!h && !mm) return onChange("");
    const hn = Number(h);
    const mn = mm === "" ? 0 : Number(mm);
    const good = hn >= 1 && hn <= 12 && mn < 60;
    // Something typed that is not a time is kept as it is, so the form says so instead of dropping it.
    onChange(good ? `${pad((hn % 12) + (x === "pm" ? 12 : 0))}:${pad(mn)}` : `${h}:${mm}`);
  }
  const digits = (t: string) => t.replace(/\D/g, "").slice(0, 2);
  const cell = { width: 68, textAlign: "center" } as const;
  return (
    <Shell {...p}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space[2] }}>
        <Box label={`${p.label}, hour`} error={p.error} value={hour} onChangeText={(t) => put(digits(t), min, half)} onBlur={onBlur} keyboardType="number-pad" maxLength={2} placeholder="9" style={cell} testID={p.testID ? `${p.testID}-hour` : undefined} />
        <T v="h2">:</T>
        <Box label={`${p.label}, minutes`} value={min} onChangeText={(t) => put(hour, digits(t), half)} onBlur={onBlur} keyboardType="number-pad" maxLength={2} placeholder="00" style={cell} testID={p.testID ? `${p.testID}-min` : undefined} />
        <Button small kind="quiet" label={half} accessibilityHint="Changes between am and pm" onPress={() => put(hour, min, half === "am" ? "pm" : "am")} testID={p.testID ? `${p.testID}-half` : undefined} />
      </View>
    </Shell>
  );
}

export function DateQ({ value, onChange, min, ...p }: Str & { min?: string }) {
  return <DateField label={p.required ? p.label : `${p.label} (optional)`} value={value} onChange={onChange} min={min} hint={p.help} error={p.error} optional={p.required ? undefined : "No date"} testID={p.testID} />;
}

/** One PDF, only picked here: the form sends it after its last check (the website's PdfPickField). */
export function PdfPickQ<F extends { name: string }>({ file, sentName, onFile, pick, check, ...p }: Common & { file: F | null; /** The PDF already on the server, kept unless another is picked. */ sentName?: string | null; onFile: (f: F) => void; pick: () => Promise<F | null>; check: (f: F) => string | null }) {
  const c = useTheme();
  const [problem, setProblem] = React.useState<string | null>(null);
  const choose = async () => {
    try {
      const f = await pick();
      if (!f) return;
      const bad = check(f);
      setProblem(bad);
      if (bad) haptic.warn();
      else onFile(f);
    } catch {
      setProblem("The file picker did not open. Try again.");
    }
  };
  return (
    <Shell {...p} error={problem ?? p.error}>
      {file ? (
        <View style={{ flexDirection: "row", alignItems: "center", gap: space[3], padding: space[4], borderRadius: layout.radius, borderWidth: 1.5, borderColor: c.fieldLine, backgroundColor: c.card }}>
          <FileText size={24} color={c.ink} />
          <T v="bodyStrong" numberOfLines={1} style={{ flex: 1 }} testID={p.testID ? `${p.testID}-file` : undefined}>
            {file.name}
          </T>
        </View>
      ) : sentName ? (
        <T v="small" tone="muted" numberOfLines={1} testID={p.testID ? `${p.testID}-sent` : undefined}>
          Already sent: {sentName}
        </T>
      ) : null}
      <Button kind="quiet" label={file || sentName ? "Choose another PDF" : "Choose a PDF"} accessibilityHint={p.label} onPress={() => void choose()} testID={p.testID} />
    </Shell>
  );
}

export type Picked = { uri: string; name: string };
export type SendPicked = (f: Picked, onProgress: (pct: number) => void) => Promise<{ ok: true } | { ok: false; error: string }>;

/** One file or photo: `pick` opens the picker (pickPdf, the camera), `send` sends it. Progress, then Try again with the same file. */
export function FileQ({ pick, send, sentName, onSent, pickLabel = "Choose a PDF", ...p }: Common & { pick: () => Promise<Picked | null>; send: SendPicked; sentName?: string | null; onSent?: (f: Picked) => void; pickLabel?: string }) {
  const c = useTheme();
  const [file, setFile] = React.useState<Picked | null>(null);
  const [state, setState] = React.useState<"idle" | "sending" | "failed" | "done">("idle");
  const [pct, setPct] = React.useState(0);
  const [problem, setProblem] = React.useState<string | null>(null);
  const live = React.useRef(true);
  React.useEffect(() => {
    live.current = true;
    return () => {
      live.current = false;
    };
  }, []);

  async function go(f: Picked) {
    setFile(f);
    setState("sending");
    setPct(0);
    setProblem(null);
    const r = await send(f, (n) => live.current && setPct(Math.max(0, Math.min(100, Math.round(n))))).catch(() => ({ ok: false as const, error: "The upload stopped. Check your connection and press Try again." }));
    if (!live.current) return;
    if (r.ok) {
      haptic.success();
      setState("done");
      onSent?.(f);
    } else {
      setState("failed");
      setProblem(r.error);
    }
  }
  const name = file?.name ?? sentName;
  const choose = async () => {
    const f = await pick().catch(() => null);
    if (f && live.current) await go(f);
  };
  return (
    <Shell {...p} error={problem ?? p.error}>
      {name ? (
        <View style={{ gap: space[3], padding: space[4], borderRadius: layout.radius, borderWidth: 1.5, borderColor: c.fieldLine, backgroundColor: c.card }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}>
            <FileText size={24} color={c.ink} />
            <View style={{ flex: 1, minWidth: 0 }}>
              <T v="bodyStrong" numberOfLines={1}>
                {name}
              </T>
              <T v="small" tone="muted" num accessibilityLiveRegion="polite">
                {state === "sending" ? `Sending, ${pct}%` : state === "failed" ? "Not sent" : "Sent"}
              </T>
            </View>
          </View>
          {state === "sending" ? (
            <View style={{ height: 8, borderRadius: 4, backgroundColor: c.tint, overflow: "hidden" }}>
              <View style={{ height: 8, width: `${pct}%`, backgroundColor: c.link }} />
            </View>
          ) : null}
        </View>
      ) : null}
      {state === "failed" && file ? <Button label="Try again" onPress={() => void go(file)} testID={p.testID ? `${p.testID}-again` : undefined} /> : null}
      {state === "sending" ? null : <Button kind="quiet" label={name ? "Choose another" : pickLabel} onPress={() => void choose()} testID={p.testID} />}
    </Shell>
  );
}

/** "Sent": what happened, what comes next, and the way on (the website's SentScreen). */
export function SentQ({ title = "Sent", line, label, onPress, testID = "form-sent" }: { title?: string; line: string; label: string; onPress: () => void; testID?: string }) {
  const c = useTheme();
  return (
    <Enter>
      <View style={{ gap: space[5], paddingVertical: space[6], alignItems: "center" }} testID={testID}>
        <View style={{ width: 80, height: 80, borderRadius: 20, backgroundColor: c.lime, alignItems: "center", justifyContent: "center" }}>
          <CheckIcon size={40} strokeWidth={3} color={c.onLime} />
        </View>
        <View style={{ gap: space[2], alignItems: "center" }} accessible accessibilityLiveRegion="polite">
          <T v="h1" style={{ textAlign: "center" }}>
            {title}
          </T>
          <T tone="muted" style={{ textAlign: "center" }}>
            {line}
          </T>
        </View>
        <Button kind="quiet" label={label} onPress={onPress} testID={`${testID}-go`} />
      </View>
    </Enter>
  );
}
