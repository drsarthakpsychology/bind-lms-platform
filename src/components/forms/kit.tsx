"use client";

import * as React from "react";
import { Camera, Check, ChevronDown, FileText, Minus, Plus, Upload, X } from "lucide-react";
import { joinPhone, PHONE_CODES, splitPhone } from "@/lib/forms/phone";
import { fieldClass, quietButton, textButton } from "@/components/ds/parts";
import { cn } from "@/lib/utils";

/**
 * The form kit: one of each question, used by every form on the website.
 * Every part is controlled (value in, onChange out), has a real label, says its
 * error under itself, and is at least 48px tall. Looks come from the design
 * tokens, so the Blocks look dresses them by itself.
 *
 * For a whole form with steps, a draft and a check screen, use KitForm
 * (./kit-form.tsx) with question definitions (src/lib/forms/fields.ts).
 */

const control = cn(fieldClass, "min-h-14 px-4 text-lg");

export type Common = {
  id: string;
  label: string;
  required?: boolean;
  help?: string;
  error?: string | null;
  disabled?: boolean;
  /** A box that belongs to the question above it: quieter words. */
  small?: boolean;
};

const aria = (p: Common) =>
  ({ "aria-invalid": p.error ? true : undefined, "aria-describedby": [p.help ? `${p.id}-help` : "", p.error ? `${p.id}-error` : ""].filter(Boolean).join(" ") || undefined }) as const;

function LabelText({ label, required }: Pick<Common, "label" | "required">) {
  return (
    <>
      {label}
      {required ? <span className="sr-only"> (required)</span> : <span className="font-normal text-muted-foreground"> (optional)</span>}
    </>
  );
}

function Help({ id, help }: Pick<Common, "id" | "help">) {
  return help ? (
    <p id={`${id}-help`} className="mt-1 type-small text-muted-foreground [overflow-wrap:anywhere]">
      {help}
    </p>
  ) : null;
}

function Problem({ id, error }: Pick<Common, "id" | "error">) {
  return error ? (
    <p id={`${id}-error`} role="alert" className="mt-2 type-small font-semibold text-destructive">
      {error}
    </p>
  ) : null;
}

/** Bigger inside a [data-form-step], where one question fills the screen. */
const labelCls = "block text-lg leading-snug font-bold [overflow-wrap:anywhere] in-data-[form-step=one]:text-2xl in-data-[form-step=one]:tracking-tight";

/** A question with one box: label, help, the box, the error. */
export function FieldShell({ children, ...p }: Common & { children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <label htmlFor={p.id} className={p.small ? "block type-body font-semibold" : labelCls}>
        <LabelText {...p} />
      </label>
      <Help {...p} />
      <div className="mt-3">{children}</div>
      <Problem {...p} />
    </div>
  );
}

/** A question with several boxes (choices). */
export function GroupShell({ children, role, ...p }: Common & { role: "radiogroup" | "group"; children: React.ReactNode }) {
  return (
    <fieldset className="min-w-0" role={role} aria-required={role === "radiogroup" ? p.required : undefined} {...aria(p)}>
      <legend className={labelCls}>
        <LabelText {...p} />
      </legend>
      <Help {...p} />
      <div className="mt-3">{children}</div>
      <Problem {...p} />
    </fieldset>
  );
}

type Str = Common & { value: string; onChange: (v: string) => void; onBlur?: () => void };
type InputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "onBlur" | "id">;

/** Short text. Pass `input` for the right phone keyboard. */
export function TextField({ value, onChange, onBlur, input, ...p }: Str & { input?: InputProps }) {
  return (
    <FieldShell {...p}>
      <input id={p.id} value={value} disabled={p.disabled} required={p.required} maxLength={500} enterKeyHint="next" onChange={(e) => onChange(e.target.value)} onBlur={onBlur} className={control} {...aria(p)} {...input} />
    </FieldShell>
  );
}

export const EmailField = (p: Str) => <TextField {...p} input={{ type: "email", inputMode: "email", autoComplete: "email", autoCapitalize: "none", autoCorrect: "off", spellCheck: false, placeholder: "you@example.com" }} />;
export const NumberField = (p: Str) => <TextField {...p} input={{ type: "text", inputMode: "decimal", autoComplete: "off" }} />;
export const DateField = ({ min, max, ...p }: Str & { min?: string; max?: string }) => <TextField {...p} input={{ type: "date", min, max }} />;
export const TimeField = (p: Str) => <TextField {...p} input={{ type: "time" }} />;

/** Long text: grows as you write, and says how much room is left only near the end. */
export function LongTextField({ value, onChange, onBlur, max = 5000, rows = 4, placeholder, area, ...p }: Str & { max?: number; rows?: number; placeholder?: string; area?: Pick<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "autoComplete"> }) {
  const left = max - value.length;
  return (
    <FieldShell {...p}>
      <textarea id={p.id} value={value} rows={rows} maxLength={max} disabled={p.disabled} required={p.required} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} onBlur={onBlur} className={cn(control, "h-auto min-h-36 py-3 leading-normal [field-sizing:content]")} {...aria(p)} {...area} />
      {left <= Math.min(200, max * 0.1) ? (
        <p className="mt-1 type-caption text-muted-foreground type-num" aria-live="polite">
          {left} letters left
        </p>
      ) : null}
    </FieldShell>
  );
}

/** A phone number with its country code. The value is one string: "+91 9876543210". */
export function PhoneField({ value, onChange, onBlur, ...p }: Str) {
  const now = splitPhone(value);
  const [picked, setPicked] = React.useState("91");
  const code = value ? now.code : picked;
  return (
    <FieldShell {...p}>
      <div className="flex min-w-0 gap-2">
        {/* The box shows only the code; the phone's own list, on top and unseen, has the country names. */}
        <span className={cn(control, "relative flex w-[5.75rem] shrink-0 items-center justify-between px-3 type-num has-[:focus-visible]:border-foreground has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50")}>
          <span aria-hidden>{code ? `+${code}` : "Other"}</span>
          <ChevronDown aria-hidden className="size-4 shrink-0 text-muted-foreground" />
          <select
            aria-label="Country code"
            value={code}
            disabled={p.disabled}
            onChange={(e) => {
              setPicked(e.target.value);
              // "Another country" starts the number with a plus, so the choice holds.
              onChange(e.target.value === "" ? "+" : joinPhone(e.target.value, code === "" ? "" : now.number));
            }}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          >
            {PHONE_CODES.map((c) => (
              <option key={c.code} value={c.code}>
                +{c.code} {c.name}
              </option>
            ))}
            <option value="">Another country</option>
          </select>
        </span>
        <input
          id={p.id}
          type="tel"
          inputMode="tel"
          enterKeyHint="next"
          autoComplete={code === "" ? "tel" : "tel-national"}
          maxLength={24}
          required={p.required}
          disabled={p.disabled}
          value={now.number}
          onChange={(e) => {
            const next = joinPhone(code, e.target.value);
            if (next) setPicked(splitPhone(next).code);
            onChange(next);
          }}
          onBlur={onBlur}
          className={cn(control, "flex-1")}
          {...aria(p)}
        />
      </div>
    </FieldShell>
  );
}

const optionCls = cn(
  "flex min-h-14 cursor-pointer items-center gap-3 rounded-[var(--ds-radius)] border-[1.5px] border-[var(--ds-card-line)] bg-card px-4 py-3 ds-press",
  "hover:border-foreground has-[:checked]:border-link has-[:checked]:bg-[color-mix(in_srgb,var(--link)_9%,var(--card))] has-[:checked]:shadow-[inset_0_0_0_1px_var(--link)]",
  "has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/60 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50",
);

function Mark({ round }: { round: boolean }) {
  return (
    <span aria-hidden className={cn("flex size-6 shrink-0 items-center justify-center border-2 border-[var(--ds-card-line)] text-transparent peer-checked:border-link peer-checked:bg-link peer-checked:text-background", round ? "rounded-full" : "rounded-md")}>
      <Check className="size-4" strokeWidth={3} />
    </span>
  );
}

type Words = { /** Words for answers that are ids. */ names?: Readonly<Record<string, string>>; /** A small line under an answer. */ notes?: Readonly<Record<string, string>> };

function Option({ type, name, value, checked, onChange, disabled, words, note }: { type: "radio" | "checkbox"; name: string; value: string; checked: boolean; onChange: () => void; disabled?: boolean; words?: string; note?: string }) {
  return (
    <label className={optionCls}>
      <input type={type} name={name} value={value} checked={checked} disabled={disabled} onChange={onChange} className="peer sr-only" />
      <Mark round={type === "radio"} />
      <span className="min-w-0 flex-1 text-lg leading-snug [overflow-wrap:anywhere]">
        {words ?? value}{" "}
        {note ? <span className="mt-0.5 block type-small text-muted-foreground">{note}</span> : null}
      </span>
    </label>
  );
}

/** Four short answers or fewer sit two in a row. */
const pairs = (options: readonly string[]) => options.length <= 4 && options.length % 2 === 0 && options.every((o) => o.length <= 11);

/** Pick one: every answer in view, one tap. */
export function ChoiceField({ value, onChange, options, names, notes, ...p }: Str & Words & { options: readonly string[] }) {
  return (
    <GroupShell role="radiogroup" {...p}>
      <div className={cn("grid gap-2", !notes && pairs(options.map((o) => names?.[o] ?? o)) && "grid-cols-2")}>
        {options.map((o) => (
          <Option key={o} type="radio" name={p.id} value={o} checked={value === o} words={names?.[o]} note={notes?.[o]} disabled={p.disabled} onChange={() => onChange(o)} />
        ))}
      </div>
    </GroupShell>
  );
}

export const YesNoField = (p: Str) => <ChoiceField {...p} options={["Yes", "No"]} />;

/** Pick as many as apply. */
export function ManyField({ value, onChange, options, names, notes, ...p }: Common & Words & { value: readonly string[]; onChange: (v: string[]) => void; options: readonly string[] }) {
  return (
    <GroupShell role="group" {...p} help={p.help ?? "Pick all that apply."}>
      <div className="grid gap-2">
        {options.map((o) => (
          <Option key={o} type="checkbox" name={p.id} value={o} checked={value.includes(o)} words={names?.[o]} note={notes?.[o]} disabled={p.disabled} onChange={() => onChange(options.filter((x) => (x === o ? !value.includes(o) : value.includes(x))))} />
        ))}
      </div>
    </GroupShell>
  );
}

/** A long list of answers as the phone's own picker. */
export function SelectField({ value, onChange, onBlur, options, names, ...p }: Str & Words & { options: readonly string[] }) {
  return (
    <FieldShell {...p}>
      <select id={p.id} value={value} required={p.required} disabled={p.disabled} onChange={(e) => onChange(e.target.value)} onBlur={onBlur} className={control} {...aria(p)}>
        <option value="">Pick one</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {names?.[o] ?? o}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}

/** How many: minus, the number, plus. The number can be typed too. */
export function StepperField({ value, onChange, onBlur, min = 0, max = 99, ...p }: Str & { min?: number; max?: number }) {
  const n = /^\d+$/.test(value) ? Number(value) : null;
  const set = (x: number) => onChange(String(Math.max(min, Math.min(max, x))));
  const btn = cn(quietButton, "size-14 shrink-0 bg-card p-0");
  return (
    <FieldShell {...p}>
      <div className="flex items-center gap-2">
        <button type="button" className={btn} aria-label={`One less: ${p.label}`} disabled={p.disabled || n === null || n <= min} onClick={() => set((n ?? min) - 1)}>
          <Minus aria-hidden />
        </button>
        <input id={p.id} type="text" inputMode="numeric" enterKeyHint="next" autoComplete="off" value={value} required={p.required} disabled={p.disabled} maxLength={3} onChange={(e) => onChange(e.target.value.replace(/\D/g, ""))} onBlur={onBlur} className={cn(control, "w-20 text-center font-bold type-num")} {...aria(p)} />
        <button type="button" className={btn} aria-label={`One more: ${p.label}`} disabled={p.disabled || (n !== null && n >= max)} onClick={() => set(n === null ? Math.max(min, 1) : n + 1)}>
          <Plus aria-hidden />
        </button>
      </div>
    </FieldShell>
  );
}

/** One thing to agree to. `links` sit outside the box, so a tap on one never ticks it. */
export function TickField({ value, onChange, links, ...p }: Common & { value: boolean; onChange: (v: boolean) => void; links?: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <label className={cn(optionCls, "items-start")}>
        <input id={p.id} type="checkbox" checked={value} required={p.required} disabled={p.disabled} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" {...aria(p)} />
        <Mark round={false} />
        <span className="min-w-0 flex-1 type-body font-semibold [overflow-wrap:anywhere]">
          <LabelText {...p} />
        </span>
      </label>
      <Help {...p} />
      {links ? <div className="mt-1 flex flex-wrap gap-x-4 pl-4 type-small">{links}</div> : null}
      <Problem {...p} />
    </div>
  );
}

export type SendFile = (file: File, o: { onProgress: (pct: number) => void; signal: AbortSignal }) => Promise<{ ok: true } | { ok: false; error: string }>;

const size = (b: number) => (b >= 1024 * 1024 ? `${(b / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

/**
 * One PDF, only picked here: the form sends it after its last check (a case PDF
 * may not leave the phone before the student has said what is taken out of it).
 */
export function PdfPickField({ file, sentName, onFile, check, ...p }: Common & { file: File | null; /** The PDF already on the server, kept unless another is picked. */ sentName?: string | null; onFile: (f: File | null) => void; /** What is wrong with this file, or null. */ check: (f: File) => Promise<string | null> | string | null }) {
  const ref = React.useRef<HTMLInputElement>(null);
  const [problem, setProblem] = React.useState<string | null>(null);
  async function take(f: File | undefined) {
    if (!f) return;
    const bad = await check(f);
    setProblem(bad);
    if (!bad) onFile(f);
  }
  return (
    <GroupShell role="group" {...p} error={problem ?? p.error}>
      <input
        ref={ref}
        type="file"
        accept="application/pdf,.pdf"
        tabIndex={-1}
        aria-hidden
        className="sr-only"
        onChange={(e) => {
          void take(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      {file ? (
        <div className="mb-2 flex min-w-0 items-center gap-3 rounded-[var(--ds-radius)] border-[1.5px] border-[var(--ds-card-line)] bg-card p-3">
          <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-md bg-[var(--ds-tint)]">
            <FileText className="size-6" />
          </span>
          <div className="min-w-0 flex-1" aria-live="polite">
            <p className="truncate type-small font-semibold">{file.name}</p>
            <p className="type-caption text-muted-foreground type-num">{size(file.size)}</p>
          </div>
        </div>
      ) : sentName ? (
        <p className="mb-2 min-w-0 truncate type-small text-muted-foreground">Already sent: {sentName}</p>
      ) : null}
      <button type="button" disabled={p.disabled} aria-label={p.label ? `${file || sentName ? "Choose another PDF" : "Choose a PDF"} for ${p.label.toLowerCase()}` : undefined} className={cn(quietButton, "min-h-14 w-full bg-card")} onClick={() => ref.current?.click()}>
        <Upload aria-hidden /> {file || sentName ? "Choose another PDF" : "Choose a PDF"}
      </button>
    </GroupShell>
  );
}

/**
 * One file, sent as soon as it is picked, with progress, Stop and Try again.
 * `send` does the sending (for example uploadPaper). A try again sends the same
 * file, so `send` should use the same id for the same file. `kind` "photo" adds
 * the camera and shows the picture.
 */
export function FileField({
  kind = "pdf",
  maxMB = 20,
  send,
  sentName,
  onSent,
  onRemove,
  ...p
}: Common & { kind?: "pdf" | "photo"; maxMB?: number; send: SendFile; /** The file already on the server, if any. */ sentName?: string | null; onSent?: (file: File) => void; onRemove?: () => void }) {
  const [file, setFile] = React.useState<File | null>(null);
  const [preview, setPreview] = React.useState<string | null>(null);
  const [state, setState] = React.useState<"idle" | "sending" | "failed" | "done">("idle");
  const [pct, setPct] = React.useState(0);
  const [problem, setProblem] = React.useState<string | null>(null);
  const pickRef = React.useRef<HTMLInputElement>(null);
  const cameraRef = React.useRef<HTMLInputElement>(null);
  const stop = React.useRef<AbortController | null>(null);

  React.useEffect(() => () => stop.current?.abort(), []);
  React.useEffect(() => (preview ? () => URL.revokeObjectURL(preview) : undefined), [preview]);

  async function go(f: File) {
    stop.current?.abort();
    const ctl = new AbortController();
    stop.current = ctl;
    setState("sending");
    setPct(0);
    setProblem(null);
    const r = await send(f, { onProgress: (n) => !ctl.signal.aborted && setPct(Math.max(0, Math.min(100, Math.round(n)))), signal: ctl.signal }).catch(() => ({ ok: false as const, error: "The upload stopped. Check your connection and press Try again." }));
    if (ctl.signal.aborted) return;
    if (r.ok) {
      setState("done");
      onSent?.(f);
    } else {
      setState("failed");
      setProblem(r.error);
    }
  }

  function take(f: File | undefined) {
    if (!f) return;
    const right = kind === "photo" ? f.type.startsWith("image/") : !/^(image|video|audio|text)\//.test(f.type) || /\.pdf$/i.test(f.name);
    if (!right) return setProblem(kind === "photo" ? "Pick a photo." : "Pick a PDF file.");
    if (f.size > maxMB * 1024 * 1024) return setProblem(`This file is ${size(f.size)}. The most is ${maxMB} MB.`);
    setFile(f);
    setPreview(kind === "photo" ? URL.createObjectURL(f) : null);
    void go(f);
  }

  function drop() {
    const wasSent = state === "done" || state === "idle";
    stop.current?.abort();
    setFile(null);
    setPreview(null);
    setState("idle");
    setProblem(null);
    if (wasSent) onRemove?.();
  }

  const name = file?.name ?? sentName ?? null;
  const input = (ref: React.RefObject<HTMLInputElement | null>, camera: boolean) => (
    <input
      ref={ref}
      type="file"
      accept={kind === "photo" ? "image/*" : "application/pdf,.pdf"}
      capture={camera ? "environment" : undefined}
      tabIndex={-1}
      aria-hidden
      className="sr-only"
      onChange={(e) => {
        take(e.target.files?.[0]);
        e.target.value = "";
      }}
    />
  );
  const pick = cn(quietButton, "min-h-14 flex-1 basis-40 bg-card");
  return (
    <GroupShell role="group" {...p} error={problem ?? p.error}>
      {input(pickRef, false)}
      {kind === "photo" ? input(cameraRef, true) : null}
      {name ? (
        <div className="rounded-[var(--ds-radius)] border-[1.5px] border-[var(--ds-card-line)] bg-card p-3">
          <div className="flex min-w-0 items-center gap-3">
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element -- a picture still on this device
              <img src={preview} alt="" className="size-14 shrink-0 rounded-md object-cover" />
            ) : (
              <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-md bg-[var(--ds-tint)]">
                <FileText className="size-6" />
              </span>
            )}
            <div className="min-w-0 flex-1" aria-live="polite">
              <p className="truncate type-small font-semibold">{name}</p>
              <p className="type-caption text-muted-foreground type-num">{state === "sending" ? `Sending, ${pct}%` : state === "failed" ? "Not sent" : "Sent"}</p>
            </div>
            <button type="button" className={cn(quietButton, "size-11 shrink-0 p-0")} aria-label={state === "sending" ? "Stop sending" : "Remove file"} onClick={drop}>
              <X aria-hidden />
            </button>
          </div>
          {state === "sending" ? (
            <div role="progressbar" aria-label={`Sending ${name}`} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className="mt-3 h-2 overflow-hidden rounded-full bg-foreground/10">
              <div className="h-full w-full origin-left bg-link transition-transform duration-200 motion-reduce:transition-none" style={{ transform: `scaleX(${pct / 100})` }} />
            </div>
          ) : null}
          {state === "failed" && file ? (
            <button type="button" className={cn(quietButton, "mt-3 w-full")} onClick={() => void go(file)}>
              Try again
            </button>
          ) : null}
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {kind === "photo" ? (
            <button type="button" disabled={p.disabled} className={pick} onClick={() => cameraRef.current?.click()}>
              <Camera aria-hidden /> Take a photo
            </button>
          ) : null}
          <button type="button" disabled={p.disabled} className={pick} onClick={() => pickRef.current?.click()}>
            <Upload aria-hidden /> {kind === "photo" ? "Choose a photo" : "Choose a PDF"}
          </button>
        </div>
      )}
    </GroupShell>
  );
}

/** "Sent": what happened and what comes next. Focus lands here, so a screen reader says it. */
export function SentScreen({ title, children }: { title: string; children?: React.ReactNode }) {
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => ref.current?.focus(), []);
  return (
    <div ref={ref} role="status" tabIndex={-1} className="flex flex-col items-center py-8 text-center outline-hidden">
      <span aria-hidden className="flex size-20 items-center justify-center rounded-[1.25rem] bg-primary text-primary-foreground motion-safe:animate-in motion-safe:zoom-in-75 motion-safe:fade-in motion-safe:duration-300">
        <Check className="size-10" strokeWidth={3} />
      </span>
      <p className="mt-6 text-2xl leading-tight font-extrabold tracking-tight [overflow-wrap:anywhere]">{title}</p>
      {children ? <div className="mt-2 type-body text-muted-foreground">{children}</div> : null}
    </div>
  );
}

/** One line of the check screen: the question, the answer, Change. */
export function ReviewRow({ label, answer, onChange }: { label: string; answer: string; onChange: () => void }) {
  return (
    <div className="flex min-w-0 items-start justify-between gap-3 border-t border-[var(--ds-hairline)] py-3">
      <div className="min-w-0">
        <dt className="type-small text-muted-foreground [overflow-wrap:anywhere]">{label}</dt>
        <dd className="mt-0.5 type-body font-semibold whitespace-pre-wrap [overflow-wrap:anywhere]">{answer || "Not answered"}</dd>
      </div>
      <button type="button" className={cn(textButton, "shrink-0")} aria-label={`Change: ${label}`} onClick={onChange}>
        Change
      </button>
    </div>
  );
}
