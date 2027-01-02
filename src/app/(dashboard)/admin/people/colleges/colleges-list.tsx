"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, Search, X } from "lucide-react";
import { useRowPatches } from "@/components/admin/optimistic";
import { SaveError } from "@/components/ds/save";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { byNext, COLLEGE_STAGES, collegeNext, crmAddDays, crmWord, isDueDay, REST_DAYS, scoreOf, type College, type CollegeChange, type CollegeStage } from "@/lib/app-api/contract-crm";
import { useAddressWord } from "@/lib/filters/address";
import { waLink } from "@/lib/crm/views";
import { cn } from "@/lib/utils";
import { btn, control, Empty, Rows } from "../../_v2/kit";
import { CallButton, CrmRow, dayWord, Dots, mainClass, MainWord, menuItem, PartTabs, StepSheet } from "../crm-ui";
import { changeCollege, deleteCollege } from "./actions";
import { CollegeForm } from "./college-form";
import { PasteColleges } from "./paste-colleges";

type Part = "open" | "talking" | "signed" | "resting" | "no" | "all";
const PARTS: { id: Part; label: string; has: (c: College, today: string) => boolean }[] = [
  { id: "open", label: "To call", has: (c, today) => c.stage === "to_call" || (c.stage !== "no" && isDueDay(c.next, today)) },
  { id: "talking", label: "Talking", has: (c) => !["to_call", "signed", "resting", "no"].includes(c.stage) },
  { id: "signed", label: "Signed", has: (c) => c.stage === "signed" },
  { id: "resting", label: "Resting", has: (c) => c.stage === "resting" },
  { id: "no", label: "No", has: (c) => c.stage === "no" },
  { id: "all", label: "All", has: () => true },
];
/** Today and late first; inside one group the better score first. */
export const collegeOrder = (list: readonly College[], today: string): College[] =>
  [...list].sort((a, b) => {
    const group = (c: College) => (isDueDay(c.next, today) ? 0 : c.next ? 2 : 1);
    return group(a) - group(b) || (group(a) === 2 ? byNext(a.next, b.next, today) : 0) || (scoreOf(b.score) ?? -1) - (scoreOf(a.score) ?? -1) || byNext(a.next, b.next, today) || a.name.localeCompare(b.name);
  });
const restDay = (today: string) => (s: CollegeStage) => (s === "resting" ? crmAddDays(today, REST_DAYS) : s === "no" ? null : undefined);

/** The colleges, with the look of the people list: Call on each row, the rest behind the dots. */
export function CollegesList({ items, today, canWrite }: { items: College[]; today: string; canWrite: boolean }) {
  const rows = useRowPatches<Partial<College>>(items);
  const live = React.useMemo(() => (rows.patches.size ? items.map((c) => ({ ...c, ...rows.patches.get(c.id) })) : items), [items, rows.patches]);
  const [word, setPart] = useAddressWord<string>("part", "open");
  const part = PARTS.find((p) => p.id === word) ?? PARTS[0]!;
  const [q, setQ] = useAddressWord<string>("q", "");
  const [adding, setAdding] = React.useState<null | "one" | "many">(null);
  const [fault, setFault] = React.useState<string | null>(null);
  const look = q.trim().toLowerCase();
  const list = collegeOrder(live.filter((c) => (look ? `${c.name} ${c.city} ${c.contact} ${c.phone}`.toLowerCase().includes(look) : part.has(c, today))), today);
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <SaveError message={fault} />
      <div className="flex min-w-0 items-center gap-2">
        <label className="relative block min-w-0 flex-1">
          <span className="sr-only">Search colleges</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className={cn(control, "w-full pr-11 pl-9")} />
          {q ? (
            <button type="button" onClick={() => setQ("")} aria-label="Clear search" className="absolute top-1/2 right-0 flex size-11 -translate-y-1/2 items-center justify-center rounded-md outline-none hover:bg-[var(--ds-tint)] focus-visible:ring-2 focus-visible:ring-ring lg:pointer-fine:size-9">
              <X className="size-4" aria-hidden />
            </button>
          ) : null}
        </label>
        {canWrite ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button type="button" className={btn.primary}><Plus aria-hidden /> Add</button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-52">
              <DropdownMenuItem className={menuItem} onSelect={() => setAdding("one")}>One college</DropdownMenuItem>
              <DropdownMenuItem className={menuItem} onSelect={() => setAdding("many")}>Many, from a list</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
      </div>
      {look ? null : <PartTabs label="Stages" items={PARTS.map((p) => ({ id: p.id, label: p.label, n: live.filter((c) => p.has(c, today)).length }))} on={part.id} onPick={(p) => setPart(p)} />}
      {list.length ? (
        <Rows label="Colleges">
          {list.map((c) => (
            <CrmRow
              key={c.id}
              longName
              href={`/admin/people/colleges/${c.id}`}
              name={c.name}
              under={c.contact || "No contact person yet"}
              step={crmWord(COLLEGE_STAGES, c.stage)}
              from={[c.city, scoreOf(c.score) === null ? "" : `${scoreOf(c.score)} of 10`].filter(Boolean).join(" · ")}
              next={c.stage === "no" ? { text: "Said no", tone: "quiet" } : dayWord(c.next, today)}
              end={<CollegeActions c={c} today={today} canWrite={canWrite} rows={rows} onFail={setFault} />}
            />
          ))}
        </Rows>
      ) : (
        <Empty>{!live.length ? "No colleges yet. Press Add to write one, or to paste a whole list." : look ? "No college with these words." : part.id === "open" ? "No college to call today." : "No college here."}</Empty>
      )}
      {adding === "one" ? <CollegeForm onClose={() => setAdding(null)} /> : null}
      {adding === "many" ? <PasteColleges onClose={() => setAdding(null)} /> : null}
    </div>
  );
}

type Patches = { set: (ids: Iterable<string>, v: Partial<College>) => number; settle: (ids: Iterable<string>, token?: number) => void; drop: (ids: Iterable<string>, token?: number) => void };
/** Call, and behind the dots the rest. The same on a row and on the page of the college. */
export function CollegeActions({ c, today, canWrite, rows, onFail, onDeleted, strong }: { /** On its own page Call is the main button. */ strong?: boolean; c: College; today: string; canWrite: boolean; rows?: Patches; onFail?: (text: string | null) => void; onDeleted?: () => void }) {
  const router = useRouter();
  const [ask, setAsk] = React.useState<null | "called" | "change" | "edit" | "delete">(null);
  const [busy, setBusy] = React.useState(false);
  const [fault, setFault] = React.useState<string | null>(null);
  const wa = waLink(c.phone);
  const change = async (b: CollegeChange): Promise<{ error: string | null }> => {
    const stage = b.stage ?? (b.call === "talked" && ["to_call", "resting", "no"].includes(c.stage) ? "called" : undefined);
    const token = rows?.set([c.id], { ...(stage ? { stage } : {}), next: collegeNext(c.next, { stage, next: b.next }, today) });
    onFail?.(null);
    const r = await changeCollege(c.id, b).catch(() => ({ error: "Could not reach the server. Nothing was saved. Try again." }));
    if (r.error) {
      rows?.drop([c.id], token);
      onFail?.(`${c.name}: ${r.error}`);
    } else {
      rows?.settle([c.id], token);
      router.refresh();
    }
    return r;
  };
  const remove = async () => {
    setBusy(true);
    setFault(null);
    const r = await deleteCollege(c.id).catch(() => ({ error: "Could not reach the server. Nothing was deleted. Try again." }));
    setBusy(false);
    if (r.error) return setFault(r.error);
    setAsk(null);
    toast.success(`${c.name} deleted`);
    if (onDeleted) onDeleted();
    router.refresh();
  };
  return (
    <>
      <CallButton strong={strong} name={c.name} phone={c.phone} onCall={canWrite ? () => setAsk("called") : undefined} other={canWrite ? <button type="button" className={mainClass} aria-label={`Add a number for ${c.name}`} onClick={() => setAsk("edit")}><Plus aria-hidden /> <MainWord>Number</MainWord></button> : undefined} />
      {canWrite || wa || c.email ? (
        <Dots name={c.name}>
          {wa ? <DropdownMenuItem asChild className={menuItem}><a href={wa} target="_blank" rel="noopener noreferrer">WhatsApp</a></DropdownMenuItem> : null}
          {c.email ? <DropdownMenuItem asChild className={menuItem}><a href={`mailto:${c.email}`}>Email</a></DropdownMenuItem> : null}
          {canWrite ? (
            <>
              {wa || c.email ? <DropdownMenuSeparator /> : null}
              <DropdownMenuItem className={menuItem} onSelect={() => setAsk("change")}>Stage, day or note</DropdownMenuItem>
              <DropdownMenuItem className={menuItem} onSelect={() => setAsk("edit")}>Change details and score</DropdownMenuItem>
              <DropdownMenuItem className={menuItem} onSelect={() => (setFault(null), setAsk("delete"))}>Delete</DropdownMenuItem>
            </>
          ) : null}
        </Dots>
      ) : null}
      {ask === "called" || ask === "change" ? <StepSheet title={ask === "called" ? "How did it go?" : c.name} call={ask === "called"} steps={COLLEGE_STAGES} step={c.stage} next={c.next} today={today} restDay={restDay(today)} onSave={({ step, ...a }) => change({ ...a, ...(step ? { stage: step } : {}) })} onClose={() => setAsk(null)} /> : null}
      {ask === "edit" ? <CollegeForm college={c} onClose={() => setAsk(null)} /> : null}
      <Dialog open={ask === "delete"} onOpenChange={(o) => !busy && !o && setAsk(null)}>
        <DialogContent data-admin-v2>
          <DialogHeader>
            <DialogTitle>{`Delete ${c.name}?`}</DialogTitle>
            <DialogDescription>The contact person and every note go too. This cannot be undone.</DialogDescription>
          </DialogHeader>
          <SaveError message={fault} />
          <DialogFooter>
            <button type="button" className={btn.quiet} disabled={busy} onClick={() => setAsk(null)}>Cancel</button>
            <button type="button" className={btn.danger} disabled={busy} onClick={() => void remove()}>Delete for good</button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
