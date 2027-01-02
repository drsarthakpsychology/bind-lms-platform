"use client";

import { FilterButton } from "@/components/filters/filter-button";
import { clearedFilters, filterLine, type FilterGroup, type FilterValues } from "@/lib/filters/filters";
import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowDown, ArrowUp, ChevronDown, ChevronRight, KeyRound, Loader2, MessageSquare, MoreHorizontal, Phone, Search, UserPlus, X } from "lucide-react";
import { toast } from "sonner";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { PersonPhoto } from "@/components/person/person-photo";
import { ACCOUNT_LABEL, ACCOUNT_TONE, type AccountStatus } from "@/lib/people/account-status";
import { validNumber } from "@/lib/profile-number/rules";
import { FLAG_LABEL, hasDetailsToFix } from "@/lib/people/attention";
import type { ParentGap } from "@/lib/parent-yes/rules";
import type { Presence } from "@/lib/people/presence";
import { setAccountStatus } from "../students/actions";
import { sendLoginLink } from "../cohorts/actions";
import { AskSendLogin } from "../students/ask-send-login";
import { copyLoginDetails } from "../students/copy-login";
import type { StudentRowLite } from "../students/student-table";
import { cn } from "@/lib/utils";
import { csvCell } from "@/lib/forms/csv";
import { telOf } from "@/components/admin/phone-links";
import { findHidden, type HiddenBatches } from "@/lib/people/hidden-batches-words";
import { Ask } from "./ask";
import { MoreMenu } from "./more-menu";
import { FoundHidden } from "./hidden-batches";
import { Empty, Meter, Status, Tag, btn, control, table, toneOf, type Tone } from "./kit";
import { someFailed, useRowPatches } from "@/components/admin/optimistic";
import { formatDateIST } from "@/lib/format";
import { AddToBatch } from "./add-to-batch";
import { ariaSort, inOrder, isSort, pickRow, type Sort } from "./students-order";
import { localDate } from "@/lib/clinic/time";

/** The account words for a row, with a lock or unlock that is still saving shown at once. */
function accountView(r: StudentRowLite, patch: "locked" | "unlocked" | undefined): { label: string; tone: Tone } {
  if (patch === "locked") return { label: ACCOUNT_LABEL.locked, tone: toneOf(ACCOUNT_TONE.locked) };
  if (patch === "unlocked") return { label: "Unlocked", tone: "ok" };
  if (r.joinsOn) return { label: `Joins on ${formatDateIST(r.joinsOn)}`, tone: "info" };
  return { label: ACCOUNT_LABEL[r.account], tone: toneOf(ACCOUNT_TONE[r.account]) };
}

const PRESENCE_LABEL: Record<Presence, string> = { now: "On now", today: "Today", week: "This week", quiet: "Not opened for 7 days", never: "Never" };
const PRESENCE_TONE: Record<Presence, Tone> = { now: "ok", today: "info", week: "info", quiet: "warn", never: "quiet" };

/**
 * The day the admin picked for "Access ends". It is saved as the end of that
 * day in UTC (see admin/students/actions.ts), so it is read back in UTC; in
 * India time it would show the next day.
 */
function accessEndDay(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

function ago(iso: string | null): string {
  if (!iso) return "Never";
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 2) return "Just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  return d < 31 ? `${d} d ago` : formatDateIST(iso, { year: false });
}

/** The download. Cells go through the shared safe cell (a name starting with = runs as no formula; +91 numbers stay as they are). */
export function csv(rows: StudentRowLite[]): string {
  const head = ["Name", "Roll number", "Email", "Mobile", "Batches", "Account", "Last active", "Minutes (7 days)", "Lectures finished", "Lectures available", "Access", "Needs attention"];
  return [head, ...rows.map((r) => [r.name, r.roll ?? "", r.email, r.mobile ?? "", r.cohorts.map((c) => c.name).join("; "), r.joinsOn ? `Joins on ${r.joinsOn}` : ACCOUNT_LABEL[r.account], r.lastSeen ?? "", r.min7, r.lecturesDone, r.lecturesAvailable, r.scope === "full" ? "Full" : "Lectures only", r.flags.map((f) => FLAG_LABEL[f]).join("; ")])]
    .map((line) => line.map(csvCell).join(","))
    .join("\n");
}

function saveList(list: StudentRowLite[]) {
  const blob = new Blob([csv(list)], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `vibha-students-${localDate(Date.now())}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}

/**
 * Students list (v2). Same filters, sorting, bulk actions and download as the
 * old list (students/student-table.tsx); only the composition is new:
 *   desktop  one filter bar, a real table with a sticky header, a row hover
 *            and a selected state, details opening under the row
 *   phones   a search box, filters behind one button, and rows that open the
 *            student's page
 * One action bar appears at the bottom only while students are ticked.
 */
export function StudentsTableV2({ rows, cohorts, canWrite, parentGaps = null, hidden = null }: { /** Students of hidden batches, so an empty search can say where they are. */ hidden?: HiddenBatches | null; /** Student id to what is missing about a parent's yes. Null: not switched on, or not for this admin. */ parentGaps?: Record<string, ParentGap> | null; rows: StudentRowLite[]; cohorts: { id: string; name: string }[]; canWrite: boolean }) {
  const router = useRouter();
  // From the address, not from the server: on the way back the browser keeps the page as it was first asked for.
  const sp = useSearchParams();
  const [initial] = React.useState<Record<string, string | undefined>>(() => Object.fromEntries(sp));
  const initialFilter = initial.filter ?? "";
  const [q, setQ] = React.useState((initial.q ?? "").slice(0, 80));
  const [cohort, setCohort] = React.useState(initial.cohort ?? "");
  const [account, setAccount] = React.useState<"" | AccountStatus>(initial.account && initial.account in ACCOUNT_LABEL ? (initial.account as AccountStatus) : "");
  const [activity, setActivity] = React.useState<"" | Presence>(initial.activity && initial.activity in PRESENCE_LABEL ? (initial.activity as Presence) : "");
  const [attention, setAttention] = React.useState(initialFilter === "attention" || initialFilter === "details");
  // Opened from the "Details to fix" number: only logins, emails, mobiles and details forms.
  const detailsOnly = initialFilter === "details";
  // Opened from "No number yet": students who are in, without a usable mobile number.
  const numberOnly = initialFilter === "number";
  // "Parent's yes missing" and "not asked yet", from their numbers above the list or from the filter.
  const [parent, setParent] = React.useState<"" | ParentGap>(!parentGaps ? "" : initialFilter === "parent" ? "missing" : initialFilter === "parent-ask" ? "ask" : "");
  const [sort, setSort] = React.useState<Sort>(isSort(initial.sort) ? initial.sort : "name");
  /** The order turned round, by pressing the same table heading again. */
  const [flip, setFlip] = React.useState(initial.turn === "1");
  const [open, setOpen] = React.useState<string | null>(null);
  const [picked, setPicked] = React.useState<Set<string>>(new Set());
  const [busy, setBusy] = React.useState<string | null>(null);
  const [adding, setAdding] = React.useState(false);
  const [pausing, setPausing] = React.useState(false);
  const [linksAsk, setLinksAsk] = React.useState(false);
  /** Whose login link is asked about. */
  const [linkFor, setLinkFor] = React.useState<StudentRowLite | null>(null);
  const lockPatch = useRowPatches<"locked" | "unlocked">(rows);

  const needle = q.trim().toLowerCase().replace(/\s+/g, " ");
  const shown = React.useMemo(() => {
    const list = rows.filter((r) => {
      if (cohort === "none" ? r.cohorts.length > 0 : cohort && !r.cohorts.some((c) => c.id === cohort)) return false;
      if (account && r.account !== account) return false;
      if (activity && r.presence !== activity) return false;
      if (attention && !(detailsOnly ? hasDetailsToFix(r.flags) : r.flags.length)) return false;
      if (numberOnly && (r.account !== "active" || r.joinsOn || validNumber(r.mobile))) return false;
      if (parent && parentGaps?.[r.id] !== parent) return false;
      if (!needle) return true;
      return `${r.name} ${r.email} ${r.roll ?? ""} ${r.mobile ?? ""}`.toLowerCase().includes(needle);
    });
    return inOrder(list, sort, flip);
  }, [rows, cohort, account, activity, attention, detailsOnly, numberOnly, parent, parentGaps, needle, sort, flip]);

  const onNow = rows.filter((r) => r.presence === "now").length;
  const pickedRows = rows.filter((r) => picked.has(r.id));
  const allShownPicked = shown.length > 0 && shown.every((r) => picked.has(r.id));
  const gapCount = (g: ParentGap) => rows.filter((r) => parentGaps?.[r.id] === g).length;
  const groups: FilterGroup[] = [
    { id: "cohort", label: "Batch", options: [{ value: "", label: "All batches" }, ...cohorts.map((c) => ({ value: c.id, label: c.name })), { value: "none", label: "Not in a batch" }] },
    { id: "account", label: "Account", options: [{ value: "", label: "Any" }, ...(Object.keys(ACCOUNT_LABEL) as AccountStatus[]).map((k) => ({ value: k, label: ACCOUNT_LABEL[k] }))] },
    { id: "activity", label: "Last active", options: [{ value: "", label: "Any time" }, ...(Object.keys(PRESENCE_LABEL) as Presence[]).map((k) => ({ value: k, label: PRESENCE_LABEL[k] }))] },
    { id: "help", label: "Needs", options: [{ value: "", label: "Everyone" }, { value: "1", label: detailsOnly ? "Details to fix" : "Students who need help" }, ...(parentGaps ? [{ value: "missing", label: `Parent's yes missing (${gapCount("missing")})` }, { value: "ask", label: `Under 18 not asked yet (${gapCount("ask")})` }] : [])] },
    { id: "sort", label: "Order", options: [{ value: "name", label: "By name" }, { value: "roll", label: "By roll number" }, { value: "active", label: "Last active first" }, { value: "lectures", label: "Most lectures first" }] },
  ];
  const values: FilterValues = { cohort, account, activity, help: parent || (attention ? "1" : ""), sort };
  function apply(v: FilterValues) {
    setCohort(v.cohort);
    setAccount(v.account as "" | AccountStatus);
    setActivity(v.activity as "" | Presence);
    setAttention(v.help === "1");
    setParent(v.help === "missing" || v.help === "ask" ? v.help : "");
    if (v.sort !== sort) setFlip(false);
    setSort(v.sort as Sort);
  }
  function pressHeading(col: Sort) {
    setFlip(col === sort ? !flip : false);
    setSort(col);
  }
  // The filters live in the address too, so opening a student and coming back finds the same list.
  React.useEffect(() => {
    const t = window.setTimeout(() => {
      const p = new URLSearchParams(window.location.search);
      const put = (k: string, v: string) => (v ? p.set(k, v) : p.delete(k));
      put("q", q.trim());
      put("cohort", cohort);
      put("account", account);
      put("activity", activity);
      put("sort", sort === "name" ? "" : sort);
      put("turn", flip ? "1" : "");
      if (!detailsOnly) put("filter", parent === "missing" ? "parent" : parent === "ask" ? "parent-ask" : attention ? "attention" : "");
      const s = p.toString();
      const next = s ? `${window.location.pathname}?${s}` : window.location.pathname;
      if (next !== window.location.pathname + window.location.search) window.history.replaceState(null, "", next);
    }, 250);
    return () => window.clearTimeout(t);
  }, [q, cohort, account, activity, attention, detailsOnly, parent, sort, flip]);
  const words = filterLine(groups, values);
  const filtersOn = Boolean(q || words);
  // Shift and click ticks every row between the last tick and this one.
  const lastPick = React.useRef<string | null>(null);
  function togglePick(id: string, shift = false) {
    const last = lastPick.current;
    lastPick.current = id;
    setPicked((p) => pickRow(p, shown.map((r) => r.id), id, last, shift));
  }
  const toggleAll = () => setPicked(allShownPicked ? new Set() : new Set(shown.map((r) => r.id)));

  async function bulk(kind: "lock" | "unlock" | "links") {
    if (busy || !pickedRows.length) return;
    setBusy(kind);
    const ids = pickedRows.map((r) => r.id);
    // The rows show the new state at once; one that fails goes back.
    if (kind !== "links") lockPatch.set(ids, kind === "lock" ? "locked" : "unlocked");
    setPicked(new Set());
    let ok = 0;
    const failed: string[] = [];
    for (const r of pickedRows) {
      const res = await (kind === "links" ? sendLoginLink(r.email) : setAccountStatus(r.id, kind === "lock" ? "blocked" : "active", kind === "lock" ? "Paused from Students (bulk)" : undefined)).catch(() => ({ error: "failed" }));
      if (res.error) failed.push(r.id);
      else ok++;
    }
    lockPatch.settle(ids.filter((id) => !failed.includes(id)));
    if (failed.length) lockPatch.drop(failed);
    setBusy(null);
    const what = kind === "links" ? "Login links sent" : kind === "lock" ? "Paused" : "Can sign in again";
    if (failed.length) toast.error(kind === "links" ? `${what}: ${ok}. ${failed.length} did not send: see Messages, Failed.` : someFailed(what, ok, failed.length));
    else toast.success(`${what}: ${ok}.`);
    router.refresh();
  }

  async function sendLink(r: StudentRowLite) {
    setLinkFor(null);
    const res = await sendLoginLink(r.email).catch(() => ({ error: "The email did not send. Check your internet, then try again." }));
    if (res.error) return void toast.error(res.error);
    toast.success(`Login link emailed to ${r.email}.`);
    router.refresh();
  }

  function download() {
    const list = pickedRows.length ? pickedRows : shown;
    saveList(list);
  }

  const heading = (col: Sort, label: string, className?: string) => {
    const dir = ariaSort(col, sort, flip);
    const Arrow = dir === "ascending" ? ArrowUp : ArrowDown;
    return (
      <th scope="col" aria-sort={dir} className={cn(table.th, className)}>
        <button type="button" onClick={() => pressHeading(col)} className="group/th -mx-1 inline-flex min-h-11 items-center gap-1 rounded px-1 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring lg:pointer-fine:min-h-7">
          {label}
          <Arrow aria-hidden className={cn("size-3.5", dir ? "text-foreground" : "opacity-0 group-hover/th:opacity-60")} />
        </button>
      </th>
    );
  };
  const cols = 7;
  const check = "size-4 accent-[var(--link)]";
  /** A 44px tap area around a small checkbox. */
  const checkWrap = "grid size-11 shrink-0 cursor-pointer place-items-center lg:pointer-fine:size-8";

  return (
    <div className="flex min-w-0 flex-col gap-3">
      {/* One filter bar */}
      <div role="search" aria-label="Filter students" className="min-w-0">
        <div className="flex min-w-0 gap-2 md:max-w-xl">
          <label className="relative block min-w-0 flex-1">
            <span className="sr-only">Search students</span>
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              type="search"
              placeholder="Name or number"
              className={cn(control, "w-full pr-1 pl-9 text-base placeholder:tracking-tight md:text-sm")}
            />
          </label>
          <FilterButton groups={groups} values={values} onApply={apply} />
          <MoreMenu
            label="More for this list"
            items={[
              { label: allShownPicked ? "Select nobody" : "Select everyone shown", onSelect: toggleAll },
              { label: "Download this list", onSelect: download },
            ]}
          />
        </div>
      </div>

      {/* Count line: what is shown, clear */}
      <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1">
        <p className="type-small text-muted-foreground type-num" aria-live="polite">
          {shown.length === rows.length ? `${rows.length} students${onNow ? `, ${onNow} on VIBHA now` : ""}` : `${shown.length} of ${rows.length}`}
        </p>
        {words ? <span className="min-w-0 type-small font-semibold [overflow-wrap:anywhere]">{words}</span> : null}
        {filtersOn ? (
          <button type="button" className={cn(btn.ghost, "-mx-2 text-link")} onClick={() => { setQ(""); apply(clearedFilters(groups)); }}>
            <X aria-hidden /> Clear
          </button>
        ) : null}
      </div>

      {shown.length === 0 ? (
        <Empty>
          {needle && findHidden(hidden, needle).length ? <FoundHidden hidden={hidden} q={needle} /> : rows.length ? "No students match these filters." : "No students yet. Add students to start."}
        </Empty>
      ) : (
        <>
          {/* Desktop: a real table */}
          <table className={cn(table.root, "hidden md:table")}>
            <thead>
              <tr>
                <th scope="col" className={cn(table.th, "w-10")}>
                  <label className={checkWrap}>
                    <input type="checkbox" className={check} checked={allShownPicked} onChange={toggleAll} aria-label="Select everyone shown" />
                  </label>
                </th>
                {heading("name", "Student")}
                <th scope="col" className={cn(table.th, "hidden 2xl:table-cell")}>Email</th>
                <th scope="col" className={cn(table.th, "hidden xl:table-cell")}>Batch</th>
                <th scope="col" className={table.th}>Account</th>
                {heading("active", "Last active")}
                {heading("lectures", "Lectures", "w-36")}
                <th scope="col" className={cn(table.th, "w-10")}><span className="sr-only">Details</span></th>
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => {
                const isOpen = open === r.id;
                const pct = r.lecturesAvailable ? Math.round((r.lecturesDone / r.lecturesAvailable) * 100) : 0;
                const sel = picked.has(r.id);
                const cell = cn(table.td, "xl:py-1.5", isOpen && "border-b-transparent");
                return (
                  <React.Fragment key={r.id}>
                    <tr className={table.tr} aria-selected={sel}>
                      <td className={cell}>
                        <label className={checkWrap} onMouseDown={(e) => e.shiftKey && e.preventDefault()}>
                          <input type="checkbox" className={check} checked={sel} onChange={(e) => togglePick(r.id, (e.nativeEvent as MouseEvent).shiftKey)} aria-label={`Select ${r.name}`} />
                        </label>
                      </td>
                      <td className={cn(cell, "max-w-0 w-[34%] 2xl:w-[24%]")}>
                        <Link href={`/admin/students/${r.id}`} className="font-semibold underline-offset-4 outline-none hover:underline focus-visible:underline [overflow-wrap:anywhere]"><PersonPhoto id={r.id} name={r.name} className="mr-2 size-8 align-middle" />{r.name}</Link>
                        <span className="block type-caption font-medium text-muted-foreground [overflow-wrap:anywhere]">
                          {r.roll ? <span className="type-num text-foreground">{r.roll}</span> : "No roll no."}<span className="2xl:hidden"> · {r.email}</span>
                        </span>
                        {r.flags.length || r.cohorts.length ? (
                          <span className="mt-1 flex flex-wrap gap-1">
                            {r.flags.map((f) => <Tag key={f} tone="warn">{FLAG_LABEL[f]}</Tag>)}
                            <span className="contents xl:hidden">{r.cohorts.map((c) => <Tag key={c.id}>{c.name}</Tag>)}</span>
                          </span>
                        ) : null}
                      </td>
                      <td className={cn(cell, "hidden 2xl:table-cell [overflow-wrap:anywhere]")}>{r.email}</td>
                      <td className={cn(cell, "hidden xl:table-cell [overflow-wrap:anywhere]")}>
                        {r.cohorts.length ? r.cohorts.map((c) => c.name).join(", ") : <span className="text-muted-foreground">None</span>}
                      </td>
                      <td className={cn(cell, "min-w-24")}>{(() => { const v = accountView(r, lockPatch.patches.get(r.id)); return <Status tone={v.tone}>{v.label}</Status>; })()}</td>
                      <td className={cn(cell, "whitespace-nowrap")}>
                        <Status tone={PRESENCE_TONE[r.presence]}>{r.presence === "now" ? "On now" : ago(r.lastSeen)}</Status>
                      </td>
                      <td className={cell}><Meter pct={pct} label={`${r.lecturesDone}/${r.lecturesAvailable}`} /></td>
                      <td className={cell}>
                        <button
                          type="button"
                          onClick={() => setOpen(isOpen ? null : r.id)}
                          aria-expanded={isOpen}
                          aria-label={isOpen ? `Hide details for ${r.name}` : `Show details for ${r.name}`}
                          className="grid size-11 place-items-center rounded-md text-muted-foreground outline-none hover:bg-[var(--ds-hairline)] hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring lg:pointer-fine:size-8"
                        >
                          <ChevronDown className={cn("size-4 transition-transform duration-[var(--ds-state)] motion-reduce:transition-none", isOpen && "rotate-180")} aria-hidden />
                        </button>
                      </td>
                    </tr>
                    {isOpen ? (
                      <tr>
                        <td colSpan={cols + 1} className="border-b border-[var(--ds-hairline)] pt-1 pb-4 pl-11 lg:pl-8">
                          <dl className="flex flex-wrap gap-x-10 gap-y-2 type-small">
                            <div><dt className="type-caption text-muted-foreground">Mobile</dt><dd className="font-semibold">{telOf(r.mobile)?.words ?? (r.mobile || "Not given")}</dd></div>
                            <div><dt className="type-caption text-muted-foreground">Access</dt><dd className="font-semibold">{r.scope === "full" ? "Full platform" : "Lectures only"}</dd></div>
                            <div><dt className="type-caption text-muted-foreground">Last 7 days</dt><dd className="font-semibold type-num">{r.min7} min on VIBHA</dd></div>
                            <div><dt className="type-caption text-muted-foreground">Access ends</dt><dd className="font-semibold">{r.expiresAt ? accessEndDay(r.expiresAt) : "No end date"}</dd></div>
                          </dl>
                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <Link href={`/admin/students/${r.id}`} className={btn.ink}>Open profile</Link>
                            {telOf(r.mobile) ? (
                              <a href={telOf(r.mobile)!.tel} className={btn.quiet} aria-label={`Call ${r.name}, ${telOf(r.mobile)!.words}`}>
                                <Phone aria-hidden /> Call
                              </a>
                            ) : null}
                            {canWrite ? (
                              <Link href={`/admin/emails?folder=notify&to=${encodeURIComponent(r.email)}`} className={btn.quiet} aria-label={`Message ${r.name}`}>
                                <MessageSquare aria-hidden /> Message
                              </Link>
                            ) : null}
                            <MoreMenu
                              label={`More for ${r.name}`}
                              items={[
                                telOf(r.mobile) && { label: "WhatsApp", onSelect: () => void window.open(telOf(r.mobile)!.wa, "_blank", "noopener,noreferrer") },
                                { label: "Access and login", onSelect: () => router.push(`/admin/students/${r.id}?tab=access`) },
                                { label: "Activity", onSelect: () => router.push(`/admin/students/${r.id}?tab=activity`) },
                                { label: "Certificates", onSelect: () => router.push(`/admin/students/${r.id}?tab=credentials`) },
                                canWrite && { label: "Send login link", meta: "Asks first", onSelect: () => setLinkFor(r) },
                                canWrite && { label: "Copy login details", meta: "To paste into WhatsApp. Older links stop working", onSelect: () => void copyLoginDetails(r.name, r.email) },
                              ]}
                            />
                          </div>
                        </td>
                      </tr>
                    ) : null}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>

          {/* Phones: rows; the row opens the student's page */}
          <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)] md:hidden">
            {shown.map((r) => {
              const sel = picked.has(r.id);
              return (
                <li key={r.id} className={cn("-mx-2 flex min-w-0 items-center gap-1 px-1", sel && "bg-[color-mix(in_oklab,var(--link)_9%,transparent)]")}>
                  <label className={checkWrap}>
                    <input type="checkbox" className={check} checked={sel} onChange={() => togglePick(r.id)} aria-label={`Select ${r.name}`} />
                  </label>
                  <Link href={`/admin/students/${r.id}`} className="flex min-h-16 min-w-0 flex-1 items-center gap-2 rounded-lg py-2 pr-1 outline-none focus-visible:ring-2 focus-visible:ring-ring active:bg-[var(--ds-tint)]">
                    <PersonPhoto id={r.id} name={r.name} className="size-10" />
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="type-body font-semibold [overflow-wrap:anywhere]">{r.name}</span>
                      <span className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
                        {(() => { const v = accountView(r, lockPatch.patches.get(r.id)); return <Status tone={v.tone}>{v.label}</Status>; })()}
                        <span className="type-small text-muted-foreground type-num">
                          {r.presence === "now" ? "On now" : ago(r.lastSeen)} · {r.lecturesDone}/{r.lecturesAvailable} lectures
                        </span>
                      </span>
                      {r.flags.length ? (
                        <span className="mt-0.5 flex flex-wrap gap-1">
                          {r.flags.map((f) => <Tag key={f} tone="warn">{FLAG_LABEL[f]}</Tag>)}
                        </span>
                      ) : null}
                    </span>
                    <ChevronRight aria-hidden className="size-5 shrink-0 text-muted-foreground" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {/* One action bar, only while students are selected */}
      {picked.size ? (
        <div
          role="region"
          aria-label="Actions for selected students"
          className="sticky bottom-[calc(var(--nav-h)+0.75rem)] z-20 mx-auto flex w-full max-w-3xl min-w-0 flex-wrap items-center gap-2 rounded-xl border border-foreground bg-background p-2 shadow-[0_8px_24px_-8px_rgb(0_0_0/0.35)]"
        >
          <span className="px-2 type-small font-bold type-num">{picked.size} selected</span>
          {canWrite ? (
            <>
              <button type="button" className={btn.quiet} disabled={Boolean(busy)} onClick={() => setLinksAsk(true)}>
                {busy === "links" ? <Loader2 className="animate-spin" aria-hidden /> : <KeyRound aria-hidden />} Send login link
              </button>
              <Link className={btn.quiet} href={`/admin/emails?folder=notify&to=${encodeURIComponent(pickedRows.map((r) => r.email).join(","))}`}>
                <MessageSquare aria-hidden /> Message
              </Link>
              {cohorts.length ? (
                <button type="button" className={btn.quiet} disabled={Boolean(busy)} onClick={() => setAdding(true)}>
                  <UserPlus aria-hidden /> Add to batch
                </button>
              ) : null}
            </>
          ) : null}
          <button type="button" className={cn(btn.ghost, "ml-auto")} onClick={() => setPicked(new Set())}>
            <X aria-hidden /> Clear
          </button>
          {/* The rarer actions, away from the everyday two. Pausing asks first. */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button type="button" className={cn(btn.ghost, "w-11 px-0 lg:pointer-fine:w-9")} aria-label="More for the selected students" disabled={Boolean(busy)}>
                {busy === "lock" || busy === "unlock" ? <Loader2 className="animate-spin" aria-hidden /> : <MoreHorizontal aria-hidden />}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-52">
              <DropdownMenuItem className="min-h-11 lg:pointer-fine:min-h-9" onSelect={download}>Download these as a list</DropdownMenuItem>
              {canWrite ? (
                <>
                  <DropdownMenuItem className="min-h-11 lg:pointer-fine:min-h-9" onSelect={() => void bulk("unlock")}>Resume sign in</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive" className="min-h-11 lg:pointer-fine:min-h-9" onSelect={() => setPausing(true)}>Pause sign in</DropdownMenuItem>
                </>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ) : null}
      <Ask
        open={pausing}
        title={`Pause ${pickedRows.length} ${pickedRows.length === 1 ? "student" : "students"}?`}
        body="They cannot sign in until you press Resume."
        confirm="Pause sign in"
        danger
        onConfirm={() => {
          setPausing(false);
          void bulk("lock");
        }}
        onClose={() => setPausing(false)}
      />
      <Ask
        open={linksAsk}
        title={`Email a login link to ${pickedRows.length} ${pickedRows.length === 1 ? "student" : "students"}?`}
        body="Older links stop working. Passwords they already set stay."
        confirm="Send the links"
        onConfirm={() => {
          setLinksAsk(false);
          void bulk("links");
        }}
        onClose={() => setLinksAsk(false)}
      />
      <AskSendLogin open={linkFor !== null} name={linkFor?.name ?? ""} email={linkFor?.email ?? ""} onSend={() => linkFor && void sendLink(linkFor)} onClose={() => setLinkFor(null)} />
      {adding ? (
        <AddToBatch
          open
          onOpenChange={setAdding}
          people={pickedRows}
          cohorts={cohorts}
          onDone={() => {
            setPicked(new Set());
            router.refresh();
          }}
        />
      ) : null}
    </div>
  );
}
