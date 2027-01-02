"use client";

import * as React from "react";
import { DayPicker } from "../website/day-picker";
import Link from "next/link";
import { MoreHorizontal, Phone } from "lucide-react";
import { MobileBottomSheet } from "@/components/mobile/mobile-bottom-sheet";
import { chipClass, chipRow, fieldClass, labelClass } from "@/components/ds/parts";
import { SaveButton, SaveError, useSaveState } from "@/components/ds/save";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { crmAddDays, NEXT_DAYS, nextWords, type CallResult, type CrmWord } from "@/lib/app-api/contract-crm";
import { telLink } from "@/lib/phone";
import { cn } from "@/lib/utils";
import { btn, Status, type Tone } from "../_v2/kit";

/** Parts that the people who want to join and the colleges share, so both lists look and work the same. */

/** Four chips: two and two on a phone, never three and one. */
const fourRow = "grid min-w-0 grid-cols-2 gap-2 *:justify-center sm:flex sm:flex-wrap";
/** One choice out of a few, as chips. */
export function Pick<K extends string>({ label, items, on, onPick, disabled }: { label: string; items: readonly CrmWord<K>[]; on: K | null; onPick: (id: K) => void; disabled?: boolean }) {
  const id = React.useId();
  return (
    <div role="group" aria-labelledby={id} className="flex min-w-0 flex-col gap-2">
      <span id={id} className={labelClass}>{label}</span>
      <span className={items.length === 4 ? fourRow : chipRow}>
        {items.map((x) => (
          <button key={x.id} type="button" aria-pressed={on === x.id} disabled={disabled} onClick={() => onPick(x.id)} className={chipClass(on === x.id)}>
            {x.label}
          </button>
        ))}
      </span>
    </div>
  );
}

/** The next day: tomorrow, in 2, in 5 days, or any day. Pressing the chosen one again takes it away. */
export function NextPick({ value, today, onPick, disabled, label = "Next day" }: { value: string | null; today: string; onPick: (day: string | null) => void; disabled?: boolean; label?: string }) {
  const id = React.useId();
  const quick = NEXT_DAYS.map((d) => ({ ...d, day: crmAddDays(today, d.days) }));
  const own = value !== null && !quick.some((d) => d.day === value);
  const [open, setOpen] = React.useState(false);
  return (
    <div role="group" aria-labelledby={id} className="flex min-w-0 flex-col gap-2">
      <span id={id} className={labelClass}>{label}</span>
      <span className={fourRow}>
        {quick.map((d) => (
          <button key={d.day} type="button" aria-pressed={value === d.day} disabled={disabled} onClick={() => (setOpen(false), onPick(value === d.day ? null : d.day))} className={chipClass(value === d.day)}>
            {d.label}
          </button>
        ))}
        <button type="button" aria-pressed={own} aria-expanded={open} disabled={disabled} onClick={() => setOpen((o) => !o)} className={chipClass(own)}>
          {own ? nextWords(value, today) : "Another day"}
        </button>
        {value && own ? (
          <button type="button" disabled={disabled} onClick={() => (setOpen(false), onPick(null))} className={chipClass(false)}>
            No day
          </button>
        ) : null}
      </span>
      {open && !disabled ? <DayPicker className="max-w-none" label="Another day" value={own ? value : null} from={today} onChange={(day) => (setOpen(false), onPick(day))} /> : null}
    </div>
  );
}

export type StepAnswer<K extends string> = { call?: CallResult; step?: K; next?: string | null; note?: string };
const RESULTS: readonly CrmWord<CallResult>[] = [{ id: "talked", label: "We talked" }, { id: "no_answer", label: "No answer" }];

/**
 * After a call ("How did it go?") or for a change at any time: the step, the next day, a few words, one Save.
 * Only what was changed is sent.
 */
export function StepSheet<K extends string>({ title, call, steps, step, next, today, restDay, onSave, onClose }: {
  title: string;
  /** Opened by the Call button: asks first whether somebody answered. */
  call: boolean;
  steps: readonly CrmWord<K>[] | null;
  step: K | null;
  next: string | null;
  today: string;
  /** A step that brings its own next day (Resting). */
  restDay?: (step: K) => string | null | undefined;
  onSave: (a: StepAnswer<K>) => Promise<{ error: string | null }>;
  onClose: () => void;
}) {
  const save = useSaveState();
  const [result, setResult] = React.useState<CallResult | null>(null);
  const [to, setTo] = React.useState<K | null>(step);
  // A day that is over is no plan for the next one.
  const [day, setDay] = React.useState<string | null>(next !== null && next > today ? next : null);
  const [note, setNote] = React.useState("");
  const [touched, setTouched] = React.useState(false);
  const moved = to !== step && to !== null;
  // After a call the old day is done: without a new one it goes.
  const dayChanged = day !== next && (touched || call);
  const ready = call ? result !== null : moved || dayChanged || Boolean(note.trim());
  const pickResult = (r: CallResult) => {
    setResult(r);
    if (r === "no_answer" && !day) setDay(crmAddDays(today, 2));
  };
  const pickStep = (k: K) => {
    setTo(k);
    const own = restDay?.(k);
    if (own === undefined) return;
    setDay(own);
    setTouched(true);
  };
  const send = async () => {
    const ok = await save.run(() => onSave({ ...(call && result ? { call: result } : {}), ...(moved ? { step: to } : {}), ...(dayChanged ? { next: day } : {}), ...(note.trim() ? { note: note.trim() } : {}) }));
    if (ok) onClose();
  };
  return (
    <MobileBottomSheet
      open
      onOpenChange={(o) => !o && onClose()}
      title={title}
      typed={Boolean(note.trim())}
      className="max-w-xl"
      footer={
        <div className="flex flex-col gap-2">
          <SaveError message={save.error} />
          <SaveButton status={save.status} disabled={!ready} onClick={() => void send()} className="w-full">Save</SaveButton>
        </div>
      }
    >
      <div data-admin-v2 data-area="admin" className="flex min-w-0 flex-col gap-5">
        {call ? <Pick label="Did you talk?" items={RESULTS} on={result} onPick={pickResult} /> : null}
        {steps && (!call || result === "talked") ? <Pick label="Step" items={steps} on={to} onPick={pickStep} /> : null}
        {!call || result ? (
          <>
            <NextPick value={day} today={today} onPick={(d) => (setDay(d), setTouched(true))} />
            <label className="flex min-w-0 flex-col gap-2">
              <span className={labelClass}>A few words</span>
              <textarea rows={2} value={note} maxLength={2000} onChange={(e) => setNote(e.target.value)} className={fieldClass} />
            </label>
          </>
        ) : null}
      </div>
    </MobileBottomSheet>
  );
}

/** The first letters of a name, in a circle. Not read out: the name stands beside it. */
function Face({ name, className }: { name: string; className?: string }) {
  const letters = name.split(/\s+/).filter((w) => /\p{L}/u.test(w)).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");
  return <span aria-hidden className={cn("flex size-11 shrink-0 items-center justify-center rounded-full bg-[var(--ds-tint)] type-small font-semibold text-foreground", className)}>{letters || "?"}</span>;
}

export type RowWords = { text: string; tone: Tone };
/**
 * One row: a face, the name, the step, the next day; Call on the right, the rest behind the dots. On a phone three
 * lines that never wrap, on a computer the same words in columns, so every row is as high as the next.
 */
export function CrmRow({ href, name, under, step, from, next, end, pick, longName = false }: { /** A name that needs the room of the face on a phone (a college). */ longName?: boolean; href: string; name: string; under: string; step: string; from: string; next: RowWords; /** The one button and the dots. */ end?: React.ReactNode; pick?: React.ReactNode }) {
  return (
    <li className="flex min-w-0 items-center gap-2 py-2.5 md:gap-3">
      {pick}
      <Link href={href} className="-mx-1 flex min-h-16 min-w-0 flex-1 items-center gap-3 rounded-lg px-1 outline-none transition-colors duration-[var(--ds-state)] hover:bg-[var(--ds-tint)] focus-visible:ring-2 focus-visible:ring-ring md:min-h-12">
        <Face name={name} className={longName ? "max-md:hidden" : undefined} />
        <span className="grid min-w-0 flex-1 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] md:items-center md:gap-4">
          <span className="min-w-0">
            <span data-keep className={cn("block type-body font-semibold", longName ? "line-clamp-2" : "truncate")}>{name}</span>
            <span data-keep className="hidden truncate type-small text-muted-foreground md:block">{under}</span>
          </span>
          <span data-keep className="truncate type-small text-muted-foreground md:hidden">{(longName ? [from, step] : [step, from]).filter(Boolean).join(" · ")}</span>
          <span data-keep className="hidden truncate type-small md:block">{step}</span>
          <span data-keep className="hidden truncate type-small text-muted-foreground md:block">{from}</span>
          <Status tone={next.tone} className="whitespace-nowrap">{next.text}</Status>
        </span>
      </Link>
      {end}
    </li>
  );
}

/** On a phone the button is its sign alone, as in the phone's own list of calls, so the name has room. */
export const mainClass = cn(btn.quiet, "w-11 px-0 md:w-[5.5rem] md:px-3");
const strongClass = cn(btn.primary, "w-[5.5rem]");
export const MainWord = ({ children }: { children: React.ReactNode }) => <span className="max-md:sr-only">{children}</span>;
/** The one button of a row. Without a number it is the next best thing, in the same place and size. `strong`: the main button of a person's own page. */
export function CallButton({ name, phone, onCall, other, strong = false }: { name: string; phone: string | null; /** Asked when the call was started. Left out for an admin who only looks. */ onCall?: () => void; other?: React.ReactNode; strong?: boolean }) {
  const tel = telLink(phone);
  if (!tel) return other ?? <span aria-hidden className="w-11 shrink-0 md:w-[5.5rem]" />;
  return (
    // The phone opens first, the question waits for him when he comes back.
    <a href={tel} aria-label={`Call ${name}`} className={strong ? strongClass : mainClass} onClick={() => onCall && setTimeout(onCall, 600)}>
      <Phone aria-hidden /> {strong ? "Call" : <MainWord>Call</MainWord>}
    </a>
  );
}

export function Dots({ name, busy, children }: { name: string; busy?: boolean; children: React.ReactNode }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" className={cn(btn.ghost, "w-11 px-0 lg:pointer-fine:w-9")} aria-label={`More for ${name}`} disabled={busy}>
          <MoreHorizontal aria-hidden />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-52">{children}</DropdownMenuContent>
    </DropdownMenu>
  );
}
export const menuItem = "min-h-11 lg:pointer-fine:min-h-9";

/** Which part of the list: each with its number, in one row that scrolls on a phone. */
export function PartTabs<K extends string>({ label, items, on, onPick }: { label: string; items: { id: K; label: string; n: number }[]; on: K; onPick: (id: K) => void }) {
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const row = ref.current;
    const b = row?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!row || !b) return;
    const left = b.offsetLeft - row.offsetLeft;
    if (left < row.scrollLeft || left + b.offsetWidth > row.scrollLeft + row.clientWidth) row.scrollLeft = Math.max(0, left - 16);
  }, [on]);
  return (
    <div ref={ref} role="group" aria-label={label} className="-mx-5 flex min-w-0 gap-2 overflow-x-auto px-5 py-1 [scrollbar-width:none] md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden">
      {items.map((v) => (
        <button key={v.id} type="button" aria-pressed={on === v.id} onClick={() => onPick(v.id)} className={cn(chipClass(on === v.id), "gap-1.5")}>
          {v.label} <span className="type-num font-normal">{v.n}</span>
        </button>
      ))}
    </div>
  );
}

/** What a day says in a row. */
export const dayWord = (next: string | null, today: string): RowWords => (!next ? { text: "No day yet", tone: "quiet" } : next < today ? { text: nextWords(next, today), tone: "alert" } : next === today ? { text: "Today", tone: "warn" } : { text: nextWords(next, today), tone: "quiet" });
