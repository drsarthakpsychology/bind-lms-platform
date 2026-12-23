"use client";

import * as React from "react";
import { Camera, Check, ChevronDown, Loader2, X } from "lucide-react";
import { fieldClass, quietButton } from "@/components/ds";
import { haptic } from "@/lib/haptics";
import { addMyPhoto } from "@/lib/prep/written-actions";
import type { PointCheck } from "@/lib/prep/key-words";
import { PHOTO_MAX } from "@/lib/prep/written";
import { cn } from "@/lib/utils";

/** 6.5 stays 6.5, 7 stays 7. */
export const num = (n: number) => String(Math.round(n * 10) / 10);
export const markWord = (n: number) => `${num(n)} ${n === 1 ? "mark" : "marks"}`;

export const writeBox = cn(fieldClass, "min-h-56 max-h-[70vh] resize-none py-3 leading-relaxed [field-sizing:content]");

/** Where the student is: Plan, Write, Check, Improve. Every step can be opened, and the current one is filled. */
export function Steps({ steps, at, done, onGo }: { steps: readonly { id: string; label: string; off?: boolean }[]; at: string; done: ReadonlySet<string>; onGo: (id: string) => void }) {
  return (
    <ol aria-label="Steps" className="grid min-w-0 grid-cols-4 gap-1.5">
      {steps.map((s, i) => {
        const on = s.id === at;
        return (
          <li key={s.id} className="min-w-0">
            <button
              type="button"
              aria-current={on ? "step" : undefined}
              disabled={s.off}
              onClick={() => onGo(s.id)}
              className={cn(
                "ds-press flex min-h-14 w-full min-w-0 cursor-pointer flex-col justify-center gap-0.5 rounded-[var(--ds-radius)] px-2 text-left outline-hidden transition-colors duration-[var(--ds-state)] focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:text-muted-foreground sm:px-3",
                on ? "bg-foreground text-background" : "bg-[var(--ds-tint)]",
              )}
            >
              <span aria-hidden className="flex h-4 items-center text-xs font-bold tabular-nums opacity-80">
                {done.has(s.id) ? <Check className="size-4" /> : i + 1}
              </span>
              <span className="truncate type-small font-bold">{s.label}</span>
              {done.has(s.id) ? <span className="sr-only">done</span> : null}
            </button>
          </li>
        );
      })}
    </ol>
  );
}

/**
 * The point list: what the marks are for. Key words are looked for in the
 * answer; the student confirms or corrects by ticking. It never says "wrong",
 * only what we did not see. The teacher marks on the same list.
 */
export function PointList({ name, points, marks, checks, ticks, onTick, by, locked = false, teacher = false }: { name: string; points: readonly string[]; marks: readonly number[]; /** Null when there is no typed text to look in (a photo). */ checks: readonly PointCheck[] | null; ticks: ReadonlySet<number>; onTick?: (i: number, on: boolean) => void; /** The teacher's ticks, shown beside the student's. */ by?: ReadonlySet<number> | null; locked?: boolean; /** On the teacher's screen: no words meant for the student. */ teacher?: boolean }) {
  return (
    <ul aria-label={name} className="min-w-0 divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
      {points.map((p, i) => {
        const c = checks?.[i];
        const on = ticks.has(i);
        const line = !c ? null : c.state === "seen" ? `We saw: ${c.found.join(", ")}` : c.state === "partly" ? `We saw: ${c.found.join(", ")}. We did not see: ${c.missing.join(", ")}` : "We did not see this";
        return (
          <li key={i}>
            <label className={cn("flex min-h-14 min-w-0 items-start gap-3 py-3", !locked && "cursor-pointer")}>
              <input
                type="checkbox"
                checked={on}
                disabled={locked}
                onChange={(e) => {
                  haptic("tap");
                  onTick?.(i, e.target.checked);
                }}
                className="mt-0.5 size-6 shrink-0 accent-[var(--foreground)]"
              />
              <span className="min-w-0 flex-1">
                <span className="block type-body font-semibold [overflow-wrap:anywhere]">{p}</span>
                {line ? <span className="block type-small text-muted-foreground [overflow-wrap:anywhere]">{line}</span> : null}
                {c && c.state !== "seen" && !locked && !teacher ? <span className="block type-small font-semibold">{on ? "You said you wrote this" : "Did you say it another way? Tick it."}</span> : null}
                {by ? <span className={cn("block type-small font-semibold", by.has(i) ? "text-status-success-fg" : "text-muted-foreground")}>{by.has(i) ? "Your teacher gave this" : "Your teacher did not find this"}</span> : null}
              </span>
              <span className="shrink-0 type-small font-semibold tabular-nums">{markWord(marks[i] ?? 0)}</span>
            </label>
          </li>
        );
      })}
    </ul>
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
    <div className="min-w-0 [overflow-wrap:anywhere]">
      {sections.map((s, i) =>
        s.heading === null ? (
          <div key={i} className="pb-4">
            {s.node}
          </div>
        ) : (
          <details key={i} open={open[i]} className="group border-t border-[var(--ds-hairline)] last:border-b">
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
          <button type="button" className={cn(quietButton, "w-full min-h-14")} disabled={busy} onClick={() => input.current?.click()}>
            {busy ? <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden /> : <Camera aria-hidden />}
            {busy ? "Adding your photo" : paths.length ? "Add another page" : "Take or pick a photo"}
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
      className={cn(quietButton, "tabular-nums")}
    >
      {from === null ? "Start timer" : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")} of ${minutes} min`}
    </button>
  );
}

const SAVE_WORD = { saved: "Saved", saving: "Saving", device: "Saved on this device" } as const;
export function SaveWord({ state }: { state: keyof typeof SAVE_WORD }) {
  return <span className="type-small text-muted-foreground">{SAVE_WORD[state]}</span>;
}
