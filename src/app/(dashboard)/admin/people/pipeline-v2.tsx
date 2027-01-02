"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Mail, MessageCircle, Plus, Search, X } from "lucide-react";

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { MobileBottomSheet } from "@/components/mobile/mobile-bottom-sheet";
import { CAME_FROM, crmDay, crmWord, cameFromOf, LOST_REASONS, STEPS, type CameFrom, type LostReason, type PersonCrmBody, type Step } from "@/lib/app-api/contract-crm";
import { isStage, nowMs, personFrom, personLost, personNext, personStep, STAGE_OF_STEP, type Person, type StageId } from "@/lib/crm/stages";
import {
  LAST_CONTACT_LABEL,
  QUICK_VIEWS,
  QUIET_DAYS,
  filterPipeline,
  hasJoined,
  inCallOrder,
  inTab,
  isQuickView,
  waLink,
  waMessage,
  type LastContact,
  type PipelineFilters,
  type QuickView,
  type StepTab,
} from "@/lib/crm/views";
import { ENROL_OPTIONS, isEnrolFilter, isEnrolled, keepEnrol, type EnrolFilter } from "@/lib/crm/enrolment";
import { FilterButton } from "@/components/filters/filter-button";
import { useAddressWord } from "@/lib/filters/address";
import { filterLine, type FilterGroup, type FilterValues } from "@/lib/filters/filters";
import { ASK_EMAIL, phoneOnly } from "@/lib/people/phone-only";
import { cn } from "@/lib/utils";
import { SaveError } from "@/components/ds/save";
import { chipClass, chipRow } from "@/components/ds/parts";
import { useRowPatches } from "@/components/admin/optimistic";
import { Empty, Rows, btn, control } from "../_v2/kit";
import { EmailCompose, type Allowance } from "../forms/email-compose";
import { WaitingLink } from "@/components/admin/waiting-link";
import { AddPerson } from "./add-person";
import { CallButton, CrmRow, dayWord, Dots, mainClass, MainWord, menuItem, PartTabs, StepSheet, type RowWords } from "./crm-ui";
import { changePerson, deletePerson, emailPeople, logActivity, logWhatsApp, markPaid, sendInvite } from "./actions";

const fmt = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short" }) : "");
const PAGE = 100;
/** The steps moved by hand. Paid comes with the money, Lost with its reason. */
const OPEN_STEPS = STEPS.filter((x) => x.id !== "paid" && x.id !== "lost") as { id: Exclude<Step, "paid" | "lost">; label: string }[];

/** What the address can hold. */
type PipelineInitial = {
  /** Which step: open (left out), all, or one of the six. */
  step: string;
  /** One of the finer views, in the filter ("Went quiet"). */
  view: string;
  quiet: string;
  q: string;
  stage: string;
  cohort: string;
  source: string;
  from: string;
  to: string;
  last: string;
  /** "1": only those whose day has come. */
  due: string;
  /** "not_enrolled" or "enrolled". */
  enrol: string;
};

type State = Required<Omit<PipelineFilters, "stage" | "lastContact" | "view" | "enrol" | "source" | "came">> & { tab: StepTab; view: QuickView; stage: StageId | ""; lastContact: LastContact; enrol: EnrolFilter; came: CameFrom | "" };
const TABS: { id: StepTab; label: string }[] = [{ id: "open", label: "To call" }, ...STEPS, { id: "all", label: "Everyone" }];

function toState(i: Partial<PipelineInitial>): State {
  const quiet = Number(i.quiet);
  const view = isQuickView(i.view) ? i.view : "all";
  const due = i.due === "1" || i.view === "follow-up";
  const day = (v?: string) => (/^\d{4}-\d{2}-\d{2}$/.test(v ?? "") ? (v as string) : "");
  const stage = i.stage && isStage(i.stage) ? i.stage : "";
  return {
    // An old link to a view, a stage or the due ones looks through everybody, as it did before.
    tab: TABS.some((t) => t.id === i.step) ? (i.step as StepTab) : view !== "all" || due || stage ? "all" : "open",
    view,
    quietDays: (QUIET_DAYS as readonly number[]).includes(quiet) ? quiet : 14,
    q: i.q ?? "",
    stage,
    cohortId: i.cohort ?? "",
    came: i.source ? cameFromOf(i.source, i.source) : "",
    from: day(i.from),
    to: day(i.to),
    lastContact: (["week", "month", "older", "never"] as const).includes(i.last as Exclude<LastContact, "">) ? (i.last as LastContact) : "",
    due,
    enrol: isEnrolFilter(i.enrol) ? i.enrol : "",
  };
}

/** Keep the part and the filters in the address (no reload), so going back lands in the same place. */
function writeUrl(s: State) {
  try {
    const p = new URLSearchParams();
    if (s.tab !== "open") p.set("step", s.tab);
    if (s.view !== "all") p.set("view", s.view);
    if (s.view === "quiet" && s.quietDays !== 14) p.set("quiet", String(s.quietDays));
    if (s.q) p.set("q", s.q);
    if (s.stage) p.set("stage", s.stage);
    if (s.cohortId) p.set("cohort", s.cohortId);
    if (s.came) p.set("source", s.came);
    if (s.from) p.set("from", s.from);
    if (s.to) p.set("to", s.to);
    if (s.lastContact) p.set("last", s.lastContact);
    if (s.due) p.set("due", "1");
    if (s.enrol) p.set("enrol", s.enrol);
    const q = p.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${q ? `?${q}` : ""}`);
  } catch {
    /* fine */
  }
}

/** The last words of a row: the day to call, or what came of it. */
export function personWord(p: Person, today: string): RowWords {
  const next = personNext(p);
  const step = personStep(p);
  if (next && next <= today) return dayWord(next, today);
  if (p.newEnquiry) return { text: p.enquiredAt && crmDay(p.enquiredAt) === today ? "Asked today" : `${step === "new" ? "Asked" : "Asked again"} ${fmt(p.enquiredAt)}`, tone: "warn" };
  if (step === "paid" && !next) return { text: p.paidAt ? `Paid ${fmt(p.paidAt)}${p.paidAmount != null ? `, ₹${p.paidAmount.toLocaleString("en-IN")}` : ""}` : hasJoined(p) ? "Student" : p.inviteSentAt ? "Login sent" : "Student, no login yet", tone: "ok" };
  if (step === "lost" && !next) return { text: personLost(p) ? crmWord(LOST_REASONS, personLost(p)) : "No reason written", tone: "quiet" };
  return dayWord(next, today);
}

/** How a change looks in the row before the server has answered. */
function shown(p: Person, b: PersonCrmBody): Partial<Person> {
  const talked = b.call === "talked" && !b.step && ["new", "talked", "lost"].includes(personStep(p));
  const stage: StageId | undefined = b.step ? STAGE_OF_STEP[b.step] : talked ? "call_done" : undefined;
  const next = b.next !== undefined ? b.next : b.step === "lost" ? null : undefined;
  return { newEnquiry: false, ...(stage ? { stage, lostReason: b.reason ?? null } : {}), ...(next !== undefined ? { followUpAt: next && `${next}T03:30:00Z` } : {}), ...(b.call ? { lastContactAt: new Date().toISOString() } : {}) };
}

/**
 * Who wants to join. The list opens with those to call today; each row has the one button Call, and the rest behind
 * the dots. The steps stand above the list, search goes through everybody, and the finer views are in the filter.
 */
export function PipelineV2({ people, cohorts, canWrite, paymentReady, allowance, waiting }: {
  people: Person[];
  cohorts: Array<{ id: string; name: string }>;
  canWrite: boolean;
  paymentReady: boolean;
  allowance: Allowance;
  waiting: number;
}) {
  const router = useRouter();
  // A change shows on the row at once; a failed save puts it back and the line says why.
  const rows = useRowPatches<Partial<Person>>(people);
  const [rowError, setRowError] = React.useState<string | null>(null);
  const live = React.useMemo(() => (rows.patches.size ? people.map((p) => ({ ...p, ...rows.patches.get(p.email) })) : people), [people, rows.patches]);
  // From the address, not from the server: on the way back the browser keeps the page as it was first asked for.
  const sp = useSearchParams();
  const [s, setS] = React.useState<State>(() => toState(Object.fromEntries(sp)));
  const [now] = React.useState(() => nowMs());
  const today = crmDay(new Date(now).toISOString());
  const [more, setMore] = useAddressWord<string>("rows", "");
  const limit = Math.max(PAGE, Number(more) || 0);
  const [picking, setPicking] = React.useState(false);
  const [selected, setSelected] = React.useState<Set<string>>(() => new Set());
  const [compose, setCompose] = React.useState<string[] | null>(null);
  const [wa, setWa] = React.useState<string[] | null>(null);
  const [adding, setAdding] = React.useState(false);

  const set = (patch: Partial<State>) => {
    const next = { ...s, ...patch };
    setS(next);
    setMore("");
    writeUrl(next);
  };
  const base = React.useMemo(() => filterPipeline(live, { ...s, source: undefined }, now).filter((p) => !s.came || personFrom(p) === s.came), [live, s, now]);
  // A name is looked for in everybody, whatever step is open.
  const list = React.useMemo(() => inCallOrder(s.q.trim() ? base : base.filter((p) => inTab(p, s.tab, today)), today), [base, s.q, s.tab, today]);
  const tabs = React.useMemo(() => TABS.map((t) => ({ ...t, n: base.filter((p) => inTab(p, t.id, today)).length })), [base, today]);
  const byEmail = React.useMemo(() => new Map(live.map((p) => [p.email, p])), [live]);
  const groupOf = (emails: string[]) => emails.map((e) => byEmail.get(e)).filter((p): p is Person => Boolean(p));

  const groups: FilterGroup[] = [
    { id: "view", label: "Show", options: QUICK_VIEWS.map((v) => ({ value: v.id === "all" ? "" : v.id, label: v.id === "quiet" ? `No contact in ${s.quietDays} days` : v.label })) },
    { id: "came", label: "Came from", options: [{ value: "", label: "Anywhere" }, ...CAME_FROM.map((x) => ({ value: x.id, label: x.label }))] },
    { id: "enrol", label: "Enrolled", options: ENROL_OPTIONS.map((o) => ({ value: o.v, label: o.l })) },
    { id: "cohortId", label: "Batch", options: [{ value: "", label: "Any batch" }, ...cohorts.map((c) => ({ value: c.id, label: c.name }))] },
    { id: "lastContact", label: "Last contact", options: [{ value: "", label: "Any time" }, ...(Object.keys(LAST_CONTACT_LABEL) as Array<Exclude<LastContact, "">>).map((k) => ({ value: k, label: LAST_CONTACT_LABEL[k] }))] },
    { id: "due", label: "Day", options: [{ value: "", label: "Any day" }, { value: "1", label: "Today or late" }] },
    { id: "from", label: "First seen from", kind: "day", options: [] },
    { id: "to", label: "First seen to", kind: "day", options: [] },
  ];
  const values: FilterValues = { view: s.view === "all" ? "" : s.view, came: s.came, enrol: s.enrol, cohortId: s.cohortId, lastContact: s.lastContact, due: s.due ? "1" : "", from: s.from, to: s.to };
  const apply = (v: FilterValues) => set({ view: isQuickView(v.view) ? v.view : "all", came: v.came as CameFrom | "", enrol: v.enrol as EnrolFilter, cohortId: v.cohortId, lastContact: v.lastContact as LastContact, due: v.due === "1", from: v.from, to: v.to });
  const words = filterLine(groups, values);
  const clear = () => set({ q: "", view: "all", stage: "", cohortId: "", came: "", from: "", to: "", lastContact: "", due: false, enrol: "" });
  const filtering = Boolean(words || s.q || s.stage);

  // Who the email window gets: the picked people the Enrolled filter still keeps (checked again on the server).
  const composeGroup = (emails: string[]) => groupOf(emails).filter((p) => !phoneOnly(p.email) && keepEnrol(isEnrolled(p), s.enrol));
  const withoutEmail = [...selected].filter(phoneOnly).length;
  const onlyPhones = selected.size > 0 && withoutEmail === selected.size;
  const allPicked = list.length > 0 && list.every((p) => selected.has(p.email));
  const toggle = (email: string) =>
    setSelected((cur) => {
      const n = new Set(cur);
      if (!n.delete(email)) n.add(email);
      return n;
    });
  const stopPicking = () => (setPicking(false), setSelected(new Set()));

  return (
    <div className={cn("flex min-w-0 flex-col gap-4", picking && "pb-24 md:pb-0")}>
      <SaveError message={rowError} />
      <WaitingLink waiting={waiting} />

      <div className="flex min-w-0 items-center gap-2">
        <label className="relative block min-w-0 flex-1">
          <span className="sr-only">Search people</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input type="search" value={s.q} onChange={(e) => set({ q: e.target.value })} placeholder="Search" className={cn(control, "w-full pr-11 pl-9")} />
          {s.q ? (
            <button type="button" onClick={() => set({ q: "" })} aria-label="Clear search" className="absolute top-1/2 right-0 flex size-11 -translate-y-1/2 items-center justify-center rounded-md outline-none hover:bg-[var(--ds-tint)] focus-visible:ring-2 focus-visible:ring-ring lg:pointer-fine:size-9">
              <X className="size-4" aria-hidden />
            </button>
          ) : null}
        </label>
        <FilterButton groups={groups} values={values} onApply={apply} compact />
        {canWrite ? (
          <button type="button" className={btn.primary} onClick={() => setAdding(true)}>
            <Plus aria-hidden /> Add
          </button>
        ) : null}
      </div>

      {s.q.trim() ? null : <PartTabs label="Steps" items={tabs} on={s.tab} onPick={(tab) => (set({ tab }), setSelected(new Set()))} />}

      {filtering || picking ? (
        <div className="flex min-h-11 min-w-0 flex-wrap items-center justify-between gap-x-4 lg:pointer-fine:min-h-9">
          <p className="min-w-0 type-small text-muted-foreground type-num" aria-live="polite">
            {list.length} {list.length === 1 ? "person" : "people"}
            {words ? <span className="font-semibold text-foreground [overflow-wrap:anywhere]"> · {words}</span> : null}
          </p>
          <div className="flex items-center gap-2">
            {filtering ? <button type="button" className={btn.ghost} onClick={clear}>Clear</button> : null}
            {picking ? <button type="button" className={btn.ghost} onClick={() => setSelected(allPicked ? new Set() : new Set(list.map((p) => p.email)))}>{allPicked ? "Pick nobody" : `Pick all ${list.length}`}</button> : null}
            {picking ? <button type="button" className={btn.ghost} onClick={stopPicking}>Stop</button> : null}
          </div>
        </div>
      ) : null}

      {list.length === 0 ? (
        <Empty>{filtering ? "Nobody here. Clear the search or the filter." : s.tab === "open" ? "Nobody to call. New people appear here by themselves." : "Nobody in this step."}</Empty>
      ) : (
        <>
          <Rows label="People">
            {list.slice(0, limit).map((p) => (
              <CrmRow
                key={p.email}
                href={`/admin/people/${p.key}`}
                name={p.name}
                under={[p.cohorts.map((c) => c.name).join(", "), phoneOnly(p.email) ? (p.phone ?? "No email") : p.email].filter(Boolean).join(" · ")}
                step={crmWord(STEPS, personStep(p))}
                from={crmWord(CAME_FROM, personFrom(p))}
                next={personWord(p, today)}
                pick={picking ? <PickBox checked={selected.has(p.email)} onChange={() => toggle(p.email)} label={`Pick ${p.name}`} /> : undefined}
                end={picking ? null : <QuickActions p={p} today={today} canWrite={canWrite} paymentReady={paymentReady} onEmail={() => setCompose([p.email])} rows={rows} onFail={setRowError} />}
              />
            ))}
          </Rows>
          {list.length > limit ? (
            <button type="button" className={cn(btn.quiet, "self-start")} onClick={() => setMore(String(limit + PAGE))}>
              Show {Math.min(PAGE, list.length - limit)} more
            </button>
          ) : null}
          {canWrite && !picking && list.length > 1 ? (
            <button type="button" className={cn(btn.ghost, "-ml-3 self-start text-muted-foreground")} onClick={() => setPicking(true)}>
              Write to many
            </button>
          ) : null}
        </>
      )}

      {canWrite && picking && selected.size > 0 ? (
        <div role="region" aria-label="Picked" className="kb-hide fixed inset-x-0 bottom-[var(--nav-h,0px)] z-30 border-t border-[var(--ds-hairline)] bg-background px-5 py-3 md:sticky md:bottom-0 md:px-0">
          <div className="mx-auto flex max-w-7xl min-w-0 flex-wrap items-center gap-2">
            <p className="min-w-0 flex-1 type-small font-semibold type-num">{selected.size} picked</p>
            <button type="button" className={btn.quiet} onClick={() => setWa([...selected])}>
              <MessageCircle aria-hidden /> WhatsApp
            </button>
            <button type="button" className={btn.primary} disabled={onlyPhones} onClick={() => setCompose([...selected])}>
              <Mail aria-hidden /> {onlyPhones ? ASK_EMAIL : `Email ${selected.size - withoutEmail}`}
            </button>
          </div>
        </div>
      ) : null}

      {adding ? <AddPerson today={today} onClose={() => setAdding(false)} /> : null}
      {compose ? (
        <EmailCompose
          open
          onOpenChange={(o) => {
            if (!o) {
              setCompose(null);
              router.refresh();
            }
          }}
          recipients={composeGroup(compose).map((p) => ({ key: p.email, name: p.name, email: p.email }))}
          allowance={allowance}
          onSend={(subject, body, designed) => emailPeople({ emails: composeGroup(compose).map((p) => p.email), subject, body, designed, audience: s.enrol })}
        />
      ) : null}
      {wa ? <WhatsAppLinks people={groupOf(wa)} onClose={() => setWa(null)} /> : null}
    </div>
  );
}

function PickBox({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <label className="-m-1 inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md hover:bg-[var(--ds-tint)] lg:pointer-fine:size-9">
      <input type="checkbox" checked={checked} onChange={onChange} aria-label={label} className="size-5 accent-[var(--link)]" />
    </label>
  );
}

type Ask = null | "called" | "change" | "lost" | "paid" | "unpaid" | "invite" | "delete";
type Patches = { set: (ids: Iterable<string>, v: Partial<Person>) => number; settle: (ids: Iterable<string>, token?: number) => void; drop: (ids: Iterable<string>, token?: number) => void };

/** Call, and behind the dots everything else for one person. Super Admin: also every change. */
export function QuickActions({ p, today, canWrite, paymentReady, onEmail, rows, onFail, onDeleted, strong }: {
  /** On their own page Call is the main button. */
  strong?: boolean;
  p: Person;
  today: string;
  canWrite: boolean;
  paymentReady: boolean;
  onEmail: () => void;
  /** The list's row patches: the change shows on the row at once and goes back if the save fails. */
  rows?: Patches;
  /** Says a failure above the list too (the row may have left this part while it saved). */
  onFail?: (text: string | null) => void;
  /** On the page of the person: where to go when they are gone. */
  onDeleted?: () => void;
}) {
  const router = useRouter();
  const [ask, setAsk] = React.useState<Ask>(null);
  const [busy, setBusy] = React.useState(false);
  const [fault, setFault] = React.useState<string | null>(null);
  const [text, setText] = React.useState("");
  const [amount, setAmount] = React.useState("");
  const noEmail = phoneOnly(p.email);
  const step = personStep(p);
  const wa = waLink(p.phone, waMessage("Hi {first_name}, ", p));
  const first = p.name.split(" ")[0] || p.name;

  /** One save: the row shows it at once, and a failure puts it back in words. */
  async function run(fn: () => Promise<{ error: string | null }>, show: Partial<Person> | undefined, done: string | null, undo?: () => void): Promise<{ error: string | null }> {
    if (busy) return { error: null };
    setBusy(true);
    setFault(null);
    onFail?.(null);
    const token = show && rows?.set([p.email], show);
    const r = await fn().catch(() => ({ error: "Could not reach the server. Check your internet, then try again." }));
    setBusy(false);
    if (r.error) {
      if (show) rows?.drop([p.email], token);
      setFault(r.error);
      onFail?.(`${p.name}: ${r.error}`);
      return r;
    }
    if (show) rows?.settle([p.email], token);
    setAsk(null);
    setText("");
    if (done) toast.success(done, undo ? { action: { label: "Undo", onClick: undo } } : undefined);
    router.refresh();
    return r;
  }
  const change = (b: PersonCrmBody) => run(() => changePerson(p.email, b), shown(p, b), null);
  const lose = (reason: LostReason) => {
    const back = { step: step as Exclude<Step, "paid">, next: personNext(p) };
    void run(() => changePerson(p.email, { step: "lost", reason }), shown(p, { step: "lost", reason }), `${first}: lost, ${crmWord(LOST_REASONS, reason).toLowerCase()}`, () => void change(back));
  };
  const open = (a: Ask) => (setFault(null), setAsk(a));
  const dialog = ask === "paid" || ask === "unpaid" || ask === "invite" || ask === "delete" ? ask : null;

  return (
    <>
      <CallButton
        strong={strong}
        name={p.name}
        phone={p.phone}
        onCall={canWrite ? () => open("called") : undefined}
        other={noEmail ? undefined : canWrite ? <button type="button" className={mainClass} aria-label={`Email ${p.name}`} onClick={onEmail}><Mail aria-hidden /> <MainWord>Email</MainWord></button> : <a href={`mailto:${p.email}`} className={mainClass} aria-label={`Email ${p.name}`}><Mail aria-hidden /> <MainWord>Email</MainWord></a>}
      />
      {canWrite || wa ? (
        <Dots name={p.name} busy={busy}>
          {wa ? (
            <DropdownMenuItem asChild className={menuItem}>
              <a href={wa} target="_blank" rel="noopener noreferrer" onClick={() => canWrite && void logWhatsApp([p.email], "Opened WhatsApp")}>WhatsApp</a>
            </DropdownMenuItem>
          ) : null}
          {canWrite ? (
            <>
              {p.phone || noEmail ? <DropdownMenuItem className={menuItem} onSelect={onEmail} disabled={noEmail}>{noEmail ? ASK_EMAIL : "Email"}</DropdownMenuItem> : null}
              <DropdownMenuSeparator />
              <DropdownMenuItem className={menuItem} onSelect={() => open("change")}>Step, day or note</DropdownMenuItem>
              {p.newEnquiry && step !== "new" ? <DropdownMenuItem className={menuItem} onSelect={() => void run(() => logActivity(p.email, "note", "Enquiry dealt with"), { newEnquiry: false }, null)}>Enquiry dealt with</DropdownMenuItem> : null}
              {p.paidAt ? <DropdownMenuItem className={menuItem} onSelect={() => open("unpaid")}>Mark not paid</DropdownMenuItem> : <DropdownMenuItem className={menuItem} onSelect={() => open("paid")}>Mark paid</DropdownMenuItem>}
              {step !== "paid" && step !== "lost" ? <DropdownMenuItem className={menuItem} onSelect={() => open("lost")}>Lost</DropdownMenuItem> : null}
              {!hasJoined(p) && !noEmail ? <DropdownMenuItem className={menuItem} onSelect={() => open("invite")}>{p.inviteSentAt ? "Send the login link again" : "Send the login link"}</DropdownMenuItem> : null}
              {!p.isStudent ? <DropdownMenuItem className={menuItem} onSelect={() => open("delete")}>Delete</DropdownMenuItem> : null}
            </>
          ) : null}
        </Dots>
      ) : null}
      {fault && !ask && !onFail ? <span role="alert" className="max-w-56 type-caption text-status-alert-fg">{fault}</span> : null}

      {ask === "called" || ask === "change" ? (
        <StepSheet title={ask === "called" ? `How did it go with ${first}?` : p.name} call={ask === "called"} steps={step === "paid" ? null : OPEN_STEPS} step={step === "paid" || step === "lost" ? null : step} next={personNext(p)} today={today} onSave={change} onClose={() => setAsk(null)} />
      ) : null}
      {ask === "lost" ? <LostSheet name={first} error={fault} onPick={lose} onClose={() => setAsk(null)} /> : null}

      <Dialog open={dialog !== null} onOpenChange={(o) => !busy && !o && setAsk(null)}>
        <DialogContent data-admin-v2>
          <DialogHeader>
            <DialogTitle>{dialog === "paid" ? `Mark ${p.name} paid` : dialog === "unpaid" ? `Mark ${p.name} not paid?` : dialog === "delete" ? `Delete ${p.name}?` : `Send ${p.name} the login link`}</DialogTitle>
            <DialogDescription className="[overflow-wrap:anywhere]">
              {dialog === "paid"
                ? paymentReady
                  ? "The amount and note are optional."
                  : "Paste 2026_11_15_people_payment.sql in Supabase first; until then this cannot be saved."
                : dialog === "unpaid"
                  ? `${p.paidAt ? `Paid ${fmt(p.paidAt)}${p.paidAmount != null ? `, ₹${p.paidAmount.toLocaleString("en-IN")}` : ""}. ` : ""}They stay in the history.`
                  : dialog === "delete"
                    ? "Their number, messages and every note go too. This cannot be undone."
                    : p.isStudent
                      ? `An email with a link to set up their login goes to ${p.email}.`
                      : `A student account is made for ${p.email}, then the login link is emailed.`}
            </DialogDescription>
          </DialogHeader>
          {dialog === "paid" ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5">
                <span className="type-small font-semibold">Amount in ₹</span>
                <input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ""))} className={cn(control, "w-full")} disabled={!paymentReady} />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="type-small font-semibold">Note</span>
                <input value={text} maxLength={300} onChange={(e) => setText(e.target.value)} placeholder="UPI, receipt number" className={cn(control, "w-full")} disabled={!paymentReady} />
              </label>
            </div>
          ) : null}
          <SaveError message={fault} />
          <DialogFooter>
            <button type="button" className={btn.quiet} disabled={busy} onClick={() => setAsk(null)}>
              Cancel
            </button>
            <button
              type="button"
              className={dialog === "delete" ? btn.danger : btn.primary}
              disabled={busy || (dialog === "paid" && !paymentReady)}
              onClick={() => {
                if (dialog === "paid") void run(() => markPaid(p.email, true, amount ? Number(amount) : null, text), { newEnquiry: false, paidAt: new Date().toISOString(), paidAmount: amount ? Number(amount) : null }, `${first} paid`);
                else if (dialog === "unpaid") void run(() => markPaid(p.email, false), { paidAt: null, paidAmount: null }, `${first}: not paid`);
                else if (dialog === "delete") void run(() => deletePerson(p.email), undefined, `${p.name} deleted`).then((r) => !r.error && onDeleted?.());
                else if (dialog === "invite")
                  void run(async () => {
                    const r = await sendInvite(p.email, p.name);
                    return r.error ? r : r.sent ? { error: null } : { error: `The link was not sent: ${r.reason ?? "unknown reason"}.` };
                  }, undefined, "Login link sent");
              }}
            >
              {busy ? <Loader2 className="animate-spin" aria-hidden /> : null}
              {dialog === "paid" ? "Mark paid" : dialog === "unpaid" ? "Mark not paid" : dialog === "delete" ? "Delete for good" : "Send"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

/** Why: one tap saves it. Undo stands in the message after it. */
function LostSheet({ name, error, onPick, onClose }: { name: string; error: string | null; onPick: (r: LostReason) => void; onClose: () => void }) {
  return (
    <MobileBottomSheet open onOpenChange={(o) => !o && onClose()} title={`Why was ${name} lost?`} className="max-w-xl">
      <div data-admin-v2 className="flex min-w-0 flex-col gap-3 pb-2">
        <span className={chipRow}>
          {LOST_REASONS.map((r) => (
            <button key={r.id} type="button" className={chipClass(false)} onClick={() => onPick(r.id)}>
              {r.label}
            </button>
          ))}
        </span>
        <SaveError message={error} />
      </div>
    </MobileBottomSheet>
  );
}

/** WhatsApp cannot send to a group from a link: one link per person, with the message filled in. */
function WhatsAppLinks({ people, onClose }: { people: Person[]; onClose: () => void }) {
  const [msg, setMsg] = React.useState("Hi {first_name}, ");
  const [opened, setOpened] = React.useState<Set<string>>(() => new Set());
  const withPhone = people.filter((p) => waLink(p.phone));
  const without = people.length - withPhone.length;
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent data-admin-v2 className="max-h-[92dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>WhatsApp {withPhone.length} {withPhone.length === 1 ? "person" : "people"}</DialogTitle>
          <DialogDescription>Each link opens WhatsApp with the message ready. {"{first_name}"} becomes their first name.</DialogDescription>
        </DialogHeader>
        <label className="flex flex-col gap-1.5">
          <span className="type-small font-semibold">Message</span>
          <textarea rows={3} value={msg} maxLength={1000} onChange={(e) => setMsg(e.target.value)} className={cn(control, "h-auto min-h-20 w-full py-2 leading-normal lg:pointer-fine:h-auto")} />
        </label>
        {without ? <p className="type-small text-muted-foreground">{without} without a usable phone number: left out.</p> : null}
        <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
          {withPhone.map((p) => {
            const href = waLink(p.phone, waMessage(msg, p)) as string;
            const done = opened.has(p.email);
            return (
              <li key={p.email} className="flex min-h-12 min-w-0 items-center justify-between gap-3 py-2">
                <span className="min-w-0">
                  <span className="block type-small font-semibold [overflow-wrap:anywhere]">{p.name}</span>
                  <span className="block type-caption text-muted-foreground">{p.phone}</span>
                </span>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={done ? btn.ghost : btn.quiet}
                  onClick={() => {
                    setOpened((s) => new Set(s).add(p.email));
                    void logWhatsApp([p.email], waMessage(msg, p));
                  }}
                >
                  {done ? "Opened" : "Open WhatsApp"}
                </a>
              </li>
            );
          })}
        </ul>
        <DialogFooter>
          <button type="button" className={btn.primary} onClick={onClose}>
            Done
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
