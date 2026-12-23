"use client";

import * as React from "react";
import { Camera, Check, ChevronDown, Clock, Loader2, X } from "lucide-react";
import { IconTile, ProgressLine } from "@/components/ds";
import { haptic } from "@/lib/haptics";
import { addMyPhoto } from "@/lib/prep/written-actions";
import { markWords, type PointCheck } from "@/lib/prep/key-words";
import { PHOTO_MAX } from "@/lib/prep/written";
import type { WrittenItem } from "@/lib/prep/written-items";
import { cn } from "@/lib/utils";

/** 6.5 stays 6.5, 7 stays 7. */
export const num = (n: number) => String(Math.round(n * 10) / 10);
export const markWord = (n: number) => `${num(n)} ${n === 1 ? "mark" : "marks"}`;

/** One raised surface for one job. The page around it stays plain. */
export const panel = "min-w-0 rounded-[var(--ds-radius)] border-[1.5px] border-[var(--ds-card-line)] bg-card";
const soft = "bg-[color-mix(in_oklab,var(--foreground)_7%,var(--card))]";
export const softBox = cn("min-w-0 rounded-[var(--ds-radius)] p-4", soft);

/** Lines to write on, as on exam paper. The lines move with the text. */
const LINE = "1.875rem";
export const paperStyle: React.CSSProperties = {
  lineHeight: LINE,
  backgroundAttachment: "local",
  backgroundImage: "linear-gradient(to bottom, transparent calc(100% - 1px), color-mix(in oklab, var(--link) 22%, transparent) calc(100% - 1px))",
  backgroundSize: `100% ${LINE}`,
};
export const paperBox = "block w-full min-w-0 resize-none bg-card px-4 py-0 text-base outline-hidden [field-sizing:content] sm:px-5";
export const paperFrame = cn(panel, "overflow-hidden transition-[border-color,box-shadow] duration-[var(--ds-state)] focus-within:border-link focus-within:ring-2 focus-within:ring-ring/40");

/** The question, set like the top of an exam sheet. */
export function QuestionHead({ item, minutes }: { item: Pick<WrittenItem, "subjectTitle" | "marks" | "question">; minutes: number }) {
  return (
    <header className={cn(panel, "p-4 sm:p-6")}>
      <div className="flex min-w-0 items-center justify-between gap-3">
        <p className="min-w-0 type-small text-muted-foreground">
          {item.subjectTitle} · {minutes} min
        </p>
        <span className="shrink-0 rounded-full bg-foreground px-3 py-1 type-small font-bold text-background tabular-nums">{markWord(item.marks)}</span>
      </div>
      <h1 className="mt-3 type-h2 text-balance [overflow-wrap:anywhere]">
        {/* Names like DSM-5-TR and ICD-11 stay on one line. */}
        {item.question.split(/(\b[A-Z]{2,}-[\w-]+)/).map((x, i) => (i % 2 ? <span key={i} className="whitespace-nowrap">{x}</span> : x))}
      </h1>
    </header>
  );
}

/** Where the student is: Plan, Write, Check, Improve, joined by a line that fills. Every step can be opened. */
export function Steps({ steps, at, done, onGo }: { steps: readonly { id: string; label: string; off?: boolean }[]; at: string; done: ReadonlySet<string>; onGo: (id: string) => void }) {
  return (
    <ol aria-label="Steps" className="grid min-w-0 grid-cols-4">
      {steps.map((s, i) => {
        const on = s.id === at;
        const ok = done.has(s.id);
        return (
          <li key={s.id} className="relative min-w-0">
            {i ? <span aria-hidden className={cn("absolute top-[1.375rem] right-[calc(50%+1.375rem)] left-[calc(-50%+1.375rem)] h-0.5 rounded-full transition-colors duration-[var(--ds-state)]", done.has(steps[i - 1].id) ? "bg-foreground" : "bg-[var(--ds-hairline)]")} /> : null}
            <button
              type="button"
              aria-current={on ? "step" : undefined}
              disabled={s.off}
              onClick={() => onGo(s.id)}
              className="ds-press group relative flex min-h-[4.25rem] w-full min-w-0 cursor-pointer flex-col items-center gap-1 rounded-[var(--ds-radius)] pt-1.5 outline-hidden focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default"
            >
              <span
                aria-hidden
                className={cn(
                  "grid size-8 place-items-center rounded-full border-2 type-small font-bold tabular-nums transition-colors duration-[var(--ds-state)]",
                  on ? "border-foreground bg-foreground text-background" : ok ? "border-foreground bg-primary text-primary-foreground" : "border-[var(--ds-card-line)] bg-card text-muted-foreground",
                )}
              >
                {ok && !on ? <Check className="size-4" strokeWidth={3} /> : i + 1}
              </span>
              <span className={cn("type-small", on ? "font-bold" : ok ? "font-semibold" : "text-muted-foreground")}>{s.label}</span>
              {ok ? <span className="sr-only">done</span> : null}
            </button>
          </li>
        );
      })}
    </ol>
  );
}

/** Two ways to do the same thing, side by side. */
export function Switch<T extends string>({ label, options, value, onChange }: { label: string; options: readonly { id: T; label: string; icon?: React.ReactNode }[]; value: T; onChange: (id: T) => void }) {
  return (
    <div role="group" aria-label={label} className={cn("flex min-w-0 rounded-[var(--ds-radius)] p-1", soft)}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
          className={cn(
            "ds-press inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg px-4 type-small whitespace-nowrap outline-hidden transition-colors duration-[var(--ds-state)] focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-4",
            value === o.id ? "bg-foreground font-bold text-background" : "font-semibold text-muted-foreground hover:text-foreground",
          )}
        >
          {o.icon}
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** The marks, big, with a line that fills. `was`: the try before this one. */
export function Score({ got, of, label, was, live = false }: { got: number; of: number; label: string; was?: number | null; live?: boolean }) {
  return (
    <div className="min-w-0 space-y-3">
      <div className="flex min-w-0 flex-wrap items-end justify-between gap-x-4 gap-y-1">
        <p role={live ? "status" : undefined} className="type-body font-semibold text-muted-foreground tabular-nums">
          <span className="mr-1.5 type-h1 text-foreground">{num(got)}</span>
          of {markWord(of)}
        </p>
        <p className="pb-1 type-small text-muted-foreground tabular-nums">{was !== undefined && was !== null ? `Last try ${num(was)}` : label}</p>
      </div>
      <ProgressLine pct={of ? (got / of) * 100 : 0} size="md" />
    </div>
  );
}

/** The student's own words, with the key words we found marked. */
export function OwnText({ text, checks }: { text: string; checks: readonly PointCheck[] | null }) {
  const parts = React.useMemo(() => markWords(text, checks?.flatMap((c) => c.found) ?? []), [text, checks]);
  return (
    <p className="type-body leading-relaxed whitespace-pre-wrap select-text [overflow-wrap:anywhere]">
      {parts.map((p, i) =>
        p.on ? (
          <mark key={i} className="rounded-sm bg-primary px-0.5 text-primary-foreground [box-decoration-break:clone]">
            {p.text}
          </mark>
        ) : (
          p.text
        ),
      )}
    </p>
  );
}

/**
 * The point list: what the marks are for. Key words are looked for in the
 * answer; the student confirms or corrects by ticking. It never says "wrong",
 * only what we did not find. The teacher marks on the same list.
 *
 * Two groups, decided when the list opens, so a tick never moves a row.
 */
export function PointList({ name, points, marks, checks, ticks, onTick, own = null, locked = false, teacher = false, done = false }: { name: string; points: readonly string[]; marks: readonly number[]; /** Null when there is no typed text to look in (a photo). */ checks: readonly PointCheck[] | null; ticks: ReadonlySet<number>; onTick?: (i: number, on: boolean) => void; /** What the student ticked, when `ticks` are the teacher's. */ own?: ReadonlySet<number> | null; locked?: boolean; /** On the teacher's screen: no words meant for the student. */ teacher?: boolean; /** Already marked: grouped by what they had. */ done?: boolean }) {
  const [top] = React.useState(() => points.map((_, i) => (done ? ticks.has(i) : checks?.[i]?.state === "seen")));
  const split = done || !!checks;
  const groups = [
    { id: "found", title: !split ? null : own ? "Your teacher gave these" : done ? "You had these" : "Key words found", line: null, rows: points.flatMap((_, i) => (!split || top[i] ? [i] : [])) },
    { id: "rest", title: done ? "Add these next time" : teacher ? "Not found in the text" : "Did you write these?", line: done || teacher ? null : "Tick any you said in your own words.", rows: points.flatMap((_, i) => (split && !top[i] ? [i] : [])) },
  ].filter((g) => g.rows.length);
  return (
    <div role="group" aria-label={name} className="min-w-0 space-y-5">
      {groups.map((g) => (
        <div key={g.id} className="min-w-0">
          {g.title ? (
            <div className="pb-2">
              <h3 className="type-body font-bold">{g.title}</h3>
              {g.line ? <p className="type-small text-muted-foreground">{g.line}</p> : null}
            </div>
          ) : null}
          <ul className={cn(panel, "divide-y divide-[var(--ds-hairline)] overflow-hidden")}>
            {g.rows.map((i) => {
              const c = checks?.[i];
              const on = ticks.has(i);
              const line = c?.state === "judge" ? (teacher || done ? null : "You decide this one") : c?.found.length ? `We saw: ${c.found.join(", ")}${c.state === "partly" && c.missing.length ? `. Not found: ${c.missing.join(", ")}` : ""}` : null;
              return (
                <li key={i}>
                  <label className={cn("relative flex min-h-14 min-w-0 items-start gap-3 px-4 py-3 transition-colors duration-[var(--ds-state)] focus-within:bg-[var(--ds-tint)]", !locked && "cursor-pointer hover:bg-[var(--ds-tint)]")}>
                    <input
                      type="checkbox"
                      checked={on}
                      disabled={locked}
                      onChange={(e) => {
                        haptic("tap");
                        onTick?.(i, e.target.checked);
                      }}
                      className="peer absolute inset-0 size-full cursor-[inherit] opacity-0"
                    />
                    <span aria-hidden className={cn("mt-px grid size-6 shrink-0 place-items-center rounded-[5px] border-2 transition-colors duration-[var(--ds-press)] peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2", on ? "border-foreground bg-primary text-primary-foreground" : "border-[var(--ds-card-line)] bg-card")}>
                      {on ? <Check className="size-4" strokeWidth={3.5} /> : null}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block type-body font-semibold [overflow-wrap:anywhere]">{points[i]}</span>
                      {line ? <span className="block type-small text-muted-foreground [overflow-wrap:anywhere]">{line}</span> : null}
                      {c && c.state !== "seen" && on && !teacher && !own ? <span className="block type-small text-muted-foreground">You said you wrote this</span> : null}
                      {own?.has(i) && !on ? <span className="block type-small font-semibold">You ticked this. Your teacher did not find it.</span> : null}
                    </span>
                    <span className="shrink-0 pt-0.5 type-small font-semibold text-muted-foreground tabular-nums">{markWord(marks[i] ?? 0)}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

export type SectionView = { heading: string | null; node: React.ReactNode; covers: number[] };

/** Our full answer in parts. It opens on the parts that explain what was missed, or on the first. */
export function AnswerParts({ sections, missed }: { sections: readonly SectionView[]; missed: ReadonlySet<number> }) {
  const need = sections.map((s) => s.heading !== null && s.covers.some((p) => missed.has(p)));
  const firstHeading = sections.findIndex((s) => s.heading !== null);
  // Decided when it opens: ticking a point later never shuts a part being read.
  const [open] = React.useState(() => need.map((n, i) => n || (!need.includes(true) && i === firstHeading)));
  return (
    <div className={cn(panel, "px-4 [overflow-wrap:anywhere] sm:px-6")}>
      {sections.map((s, i) =>
        s.heading === null ? (
          <div key={i} className="py-4">
            {s.node}
          </div>
        ) : (
          <details key={i} open={open[i]} className="group border-t border-[var(--ds-hairline)] first:border-t-0">
            <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 rounded-lg py-2 outline-hidden focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
              <h3 className="min-w-0 flex-1 type-body font-bold">
                {s.heading}
                {need[i] ? <span className="block type-small font-semibold text-link">You missed something here</span> : null}
              </h3>
              <ChevronDown aria-hidden className="size-5 shrink-0 text-muted-foreground transition-transform duration-[var(--ds-state)] group-open:rotate-180 motion-reduce:transition-none" />
            </summary>
            <div className="pb-5">{s.node}</div>
          </details>
        ),
      )}
    </div>
  );
}

/** A photo made small enough to send on a weak connection, still sharp enough to read handwriting. */
async function shrink(file: File): Promise<string> {
  const img = await createImageBitmap(file, { imageOrientation: "from-image" });
  for (const [side, quality] of [[1800, 0.75], [1500, 0.65], [1200, 0.55]] as const) {
    const k = Math.min(1, side / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.round(img.width * k);
    c.height = Math.round(img.height * k);
    c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
    const data = c.toDataURL("image/jpeg", quality);
    if (data.length < 900_000 || side === 1200) return data;
  }
  throw new Error("too big");
}

/** Photos of an answer written on paper. */
export function Photos({ paths, urls, onChange, locked = false }: { paths: readonly string[]; urls: Record<string, string>; onChange?: (paths: string[]) => void; locked?: boolean }) {
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [fresh, setFresh] = React.useState<Record<string, string>>({});
  const input = React.useRef<HTMLInputElement>(null);
  const now = React.useRef(paths);
  React.useEffect(() => {
    now.current = paths;
  });

  async function add(files: FileList | null) {
    setError(null);
    setBusy(true);
    try {
      for (const f of [...(files ?? [])].slice(0, PHOTO_MAX - now.current.length)) {
        const data = await shrink(f);
        const r = await addMyPhoto(data);
        if ("error" in r) {
          setError(r.error);
          break;
        }
        setFresh((x) => ({ ...x, [r.path]: data }));
        now.current = [...now.current, r.path];
        onChange?.([...now.current]);
      }
    } catch {
      setError("This photo did not go through. Check your internet and try again.");
    }
    setBusy(false);
    if (input.current) input.current.value = "";
  }

  return (
    <div className="min-w-0 space-y-3">
      {paths.length ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3" aria-label="Your photos">
          {paths.map((p, i) => (
            <li key={p} className="relative min-w-0">
              {(fresh[p] ?? urls[p]) ? (
                <a href={fresh[p] ?? urls[p]} target="_blank" rel="noopener noreferrer" className="block rounded-[var(--ds-radius)] outline-hidden focus-visible:ring-2 focus-visible:ring-ring">
                  {/* A private, signed link: next/image cannot fetch it. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={fresh[p] ?? urls[p]} alt={`Page ${i + 1} of your answer`} className="aspect-[3/4] w-full rounded-[var(--ds-radius)] bg-[var(--ds-tint)] object-cover" />
                </a>
              ) : (
                <span className="grid aspect-[3/4] w-full place-items-center rounded-[var(--ds-radius)] bg-[var(--ds-tint)] type-small">Page {i + 1}</span>
              )}
              {!locked ? (
                <button type="button" aria-label={`Remove page ${i + 1}`} onClick={() => onChange?.(paths.filter((x) => x !== p))} className="absolute top-1.5 right-1.5 grid size-11 cursor-pointer place-items-center rounded-full bg-foreground text-background outline-hidden focus-visible:ring-2 focus-visible:ring-ring">
                  <X className="size-5" aria-hidden />
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
      {!locked && paths.length < PHOTO_MAX ? (
        <>
          <input ref={input} type="file" accept="image/*" multiple className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => void add(e.target.files)} />
          <button
            type="button"
            disabled={busy}
            onClick={() => input.current?.click()}
            className="ds-press flex min-h-40 w-full min-w-0 cursor-pointer flex-col items-center justify-center gap-3 rounded-[var(--ds-radius)] border-2 border-dashed border-[var(--ds-card-line)] bg-card p-4 text-center outline-hidden transition-colors duration-[var(--ds-state)] hover:border-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default"
          >
            <IconTile>{busy ? <Loader2 className="animate-spin motion-reduce:animate-none" /> : <Camera />}</IconTile>
            <span className="type-body font-bold">{busy ? "Adding your photo" : paths.length ? "Add another page" : "Take or pick a photo"}</span>
          </button>
          <p className="type-small text-muted-foreground">Only your own writing. Never a patient&apos;s paper.</p>
        </>
      ) : null}
      <p role="alert" className="type-small font-semibold text-destructive empty:hidden">
        {error}
      </p>
    </div>
  );
}

/** Off until the student turns it on. It counts up and never stops them. */
export function Timer({ minutes }: { minutes: number }) {
  const [from, setFrom] = React.useState<number | null>(null);
  const [now, setNow] = React.useState(0);
  React.useEffect(() => {
    if (from === null) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [from]);
  const s = from === null ? 0 : Math.max(0, Math.floor((now - from) / 1000));
  return (
    <button
      type="button"
      aria-pressed={from !== null}
      onClick={() => {
        const t = Date.now();
        setNow(t);
        setFrom(from === null ? t : null);
      }}
      className={cn("ds-press inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-3 type-small font-semibold tabular-nums outline-hidden focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-4", from === null ? "text-muted-foreground hover:text-foreground" : "text-foreground")}
    >
      <Clock aria-hidden />
      {from === null ? "Start timer" : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")} of ${minutes} min`}
    </button>
  );
}

const SAVE_WORD = { saved: "Saved", saving: "Saving", device: "Saved on this device" } as const;
export function SaveWord({ state }: { state: keyof typeof SAVE_WORD }) {
  return <span className="type-small text-muted-foreground">{SAVE_WORD[state]}</span>;
}
