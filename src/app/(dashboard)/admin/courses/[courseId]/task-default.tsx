"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { PendingRing, SaveError, useSaveState } from "@/components/ds/save";
import { CUSTOM_PARTS, DEFAULT_TASK_INSTRUCTIONS, type CustomPart, type TaskKind } from "@/lib/course/task";
import { DEFAULT_KINDS, type TaskDefault } from "@/lib/course/task-default";
import { cn } from "@/lib/utils";
import { saveTaskDefaultAction } from "./task-default-actions";
import { TASK_CHOICES } from "./task-block";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

const PART_LABELS: Record<CustomPart, string> = { text: "Written answer", link: "A link", file: "A file" };
const CHOICES = TASK_CHOICES.filter((c) => c.value === "none" || DEFAULT_KINDS.includes(c.value));

/** One line saying what new lectures start with, for the closed panel's title. */
export function defaultSummary(d: TaskDefault): string {
  if (!d.on) return "New lectures start with no task.";
  const label = TASK_CHOICES.find((c) => c.value === d.kind)?.label ?? d.kind;
  const due = d.dueHours ? `due ${d.dueHours} hours after students can watch it` : "no due time";
  return `New lectures start with: ${label}, ${due}.`;
}

/**
 * "Default task": what the Task for students block starts with on every new
 * lecture of every course. Super Admin only. Lectures already uploaded keep
 * what they have.
 */
export function TaskDefaultPanel({ initial }: { initial: TaskDefault }) {
  const router = useRouter();
  const [d, setD] = useState<TaskDefault>(initial);
  // Save answers on the tap (label stays, a quiet ring only if the wait runs long); a failure keeps the choices and says why.
  const saveState = useSaveState();
  const pending = saveState.pending;
  const [saved, setSaved] = useState(false);
  const set = (patch: Partial<TaskDefault>) => {
    setD((x) => ({ ...x, ...patch }));
    setSaved(false);
  };
  const choice: TaskKind | "none" = d.on ? d.kind : "none";

  function pick(next: TaskKind | "none") {
    if (next === "none") return set({ on: false });
    const keep = d.instructions.trim() && d.instructions !== DEFAULT_TASK_INSTRUCTIONS[d.kind];
    set({ on: true, kind: next, instructions: keep ? d.instructions : DEFAULT_TASK_INSTRUCTIONS[next], parts: next === "custom" && !d.parts.length ? ["text"] : d.parts });
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (pending) return;
    const got: { r?: Awaited<ReturnType<typeof saveTaskDefaultAction>> } = {};
    const ok = await saveState.run(async () => (got.r = await saveTaskDefaultAction(d)));
    if (!ok) return;
    if (got.r?.saved) setD(got.r.saved);
    setSaved(true);
    router.refresh();
  }

  return (
    <form onSubmit={save} aria-label="Default task" className="min-w-0 max-w-2xl space-y-4">
      <p className="text-small text-muted-foreground">New lectures start with this. Lectures already uploaded do not change.</p>
      <div role="radiogroup" aria-label="Default task kind" className="grid gap-2 sm:grid-cols-2">
        {CHOICES.map((o) => {
          const on = choice === o.value;
          return (
            <label
              key={o.value}
              className={cn(
                "flex min-h-12 cursor-pointer items-start gap-2.5 rounded-md border-2 px-3 py-2 transition-colors duration-fast",
                on ? "border-foreground bg-primary text-primary-foreground" : "border-foreground/25 bg-background hover:border-foreground",
              )}
            >
              <input type="radio" name="default-kind" checked={on} onChange={() => pick(o.value)} className="mt-1 size-4 shrink-0 accent-[#111111]" />
              <span className="text-sm font-bold break-words">{o.label}</span>
            </label>
          );
        })}
      </div>

      {d.on ? (
        <div className="min-w-0 space-y-4">
          {d.kind === "custom" ? (
            <fieldset>
              <legend className="text-small font-medium">Students can send</legend>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
                {CUSTOM_PARTS.map((p) => (
                  <label key={p} className="flex cursor-pointer items-center gap-1.5 text-small">
                    <input type="checkbox" checked={d.parts.includes(p)} onChange={() => set({ parts: d.parts.includes(p) ? d.parts.filter((x) => x !== p) : [...d.parts, p] })} className="size-4 accent-[#111111]" />
                    {PART_LABELS[p]}
                  </label>
                ))}
              </div>
            </fieldset>
          ) : null}
          <div className="space-y-1.5">
            <Label htmlFor="default-instructions">Instructions</Label>
            <Textarea id="default-instructions" rows={3} value={d.instructions} onChange={(e) => set({ instructions: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="default-hours">Hours after students can watch it</Label>
            <Input
              id="default-hours"
              type="number"
              min={1}
              inputMode="numeric"
              placeholder="No due time"
              value={d.dueHours ?? ""}
              onChange={(e) => set({ dueHours: e.target.value.trim() === "" ? null : Number(e.target.value) || null })}
              className="w-28"
            />
          </div>
          <div className="grid gap-2.5">
            <Row label="Allow late" checked={d.allowLate} onChange={(allowLate) => set({ allowLate })} />
            <Row label="Must do" checked={d.required} onChange={(required) => set({ required })} />
            <Row label="Lock Mark as watched until it is sent" checked={d.lockWatched} onChange={(lockWatched) => set({ lockWatched })} />
          </div>
        </div>
      ) : null}

      <SaveError message={saveState.error ? `Not saved. Your choices are still here. ${saveState.error}` : null} />
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="sm" className="relative" aria-busy={pending || undefined} disabled={saved}>
          {saved ? "Saved" : "Save default"}
          {saveState.status === "slow" ? <PendingRing delayMs={0} className="absolute top-1/2 right-1 -translate-y-1/2" /> : null}
        </Button>
        {saved ? (
          <span role="status" className="flex items-center gap-1.5 text-caption text-status-success-fg">
            <CheckCircle2 className="size-3.5" aria-hidden />
            {defaultSummary(d)}
          </span>
        ) : null}
      </div>
    </form>
  );
}

function Row({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex min-h-6 items-center gap-2.5 text-small font-medium">
      <Switch checked={checked} onCheckedChange={onChange} aria-label={label} />
      {label}
    </label>
  );
}
