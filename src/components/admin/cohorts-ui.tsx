"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { SavedMark, SaveError, SAVE_FAILED } from "@/components/ds/save";
import { heldLectures, type HeldLecture } from "@/lib/cohorts/held";
import { HeldLectureList } from "./held-lectures";
import { AlertTriangle, Check, Loader2, Mail, Minus, Plus, Settings2, UserMinus, X } from "lucide-react";
import {
  addPeopleFromPaste,
  createCohort,
  previewPeopleFromPaste,
  reopenDetails,
  removeFromCohort,
  restoreToCohort,
  sendLoginLink,
  setJoinDay,
  setCohortLessons,
  setPersonCohorts,
  setPersonLessons,
  setPersonScope,
  updateCohort,
  type AddRow,
  type RemovedMembership,
  type ReviewRow,
} from "@/app/(dashboard)/admin/cohorts/actions";
import { pasteCount } from "@/app/(dashboard)/admin/students/people-paste";
import { AskSendLogin } from "@/app/(dashboard)/admin/students/ask-send-login";
import type { NameMatch } from "@/app/(dashboard)/admin/students/people-paste";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { addDays, localDate } from "@/lib/clinic/time";
import { formatDateIST } from "@/lib/format";
import { cn } from "@/lib/utils";

type CohortOpt = { id: string; name: string; status?: string };
type Lesson = { id: string; title: string; week: number | null; status: string | null; course_id: string; course_title: string; playable?: boolean; coursePublished?: boolean };

const field = "h-11 w-full rounded-xl border-2 border-foreground bg-card px-3 text-sm font-medium";

/* -------------------------------------------------------- new cohort form */
export function NewCohortForm({ courses }: { courses: { id: string; title: string }[] }) {
  const router = useRouter();
  const [pending, start] = React.useTransition();
  const [name, setName] = React.useState("");
  const [startsOn, setStartsOn] = React.useState("");
  const [courseId, setCourseId] = React.useState(courses[0]?.id ?? "");
  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await createCohort({ name, startsOn, status: "upcoming", courseId });
          if (r.error) return void toast.error(r.error);
          toast.success(`${name} created`);
          setName("");
          router.push(`/admin/cohorts/${r.id}`);
        });
      }}
    >
      <div className="space-y-1.5">
        <Label htmlFor="cohort-name">Name</Label>
        <Input id="cohort-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Cohort 2" required />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="cohort-start">Starts on</Label>
          <Input id="cohort-start" type="date" value={startsOn} onChange={(e) => setStartsOn(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="cohort-course">Course</Label>
          <select id="cohort-course" className={field} value={courseId} onChange={(e) => setCourseId(e.target.value)}>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
            <option value="">No course</option>
          </select>
        </div>
      </div>
      <Button type="submit" disabled={pending || !name.trim()}>
        {pending ? <Loader2 className="animate-spin" aria-hidden /> : <Plus aria-hidden />} Create batch
      </Button>
    </form>
  );
}

/* ------------------------------------------------------ add people by email */
const OUTCOME: Record<AddRow["outcome"], string> = {
  created: "New account",
  added: "Added",
  already: "Already in this batch",
  failed: "Not added",
};

/** What each row means in the review step (before anything is written). */
const REVIEW_OUTCOME: Record<ReviewRow["outcome"], string> = {
  new: "New account",
  existing: "Existing student",
  already: "Already in this batch",
  duplicate: "Duplicate",
};

/**
 * THE add-people form (Students → Add, the cohort page, and the Add people
 * panel reachable from anywhere). Paste names or emails → pick a cohort →
 * tick "send login email" → done. `pickCohort` shows the cohort picker even
 * when a default cohort is set (the panel preselects the page's cohort).
 */
export function AddPeopleForm({
  cohorts,
  defaultCohortId,
  initialText = "",
  pickCohort = false,
  idPrefix = "add",
  onTyped,
}: {
  cohorts: CohortOpt[];
  defaultCohortId?: string;
  initialText?: string;
  pickCohort?: boolean;
  /** Unique ids when two forms can be on one page (the panel over the cohort page). */
  idPrefix?: string;
  /** Told whether there are typed names that are not added yet. */
  onTyped?: (typed: boolean) => void;
}) {
  const router = useRouter();
  const [pending, start] = React.useTransition();
  const [text, setText] = React.useState(initialText);
  const [cohortId, setCohortId] = React.useState(defaultCohortId ?? (cohorts.length === 1 ? cohorts[0]!.id : ""));
  const [scope, setScope] = React.useState<"full" | "lectures_only">("full");
  const [mail, setMail] = React.useState(true);
  /** Today and Tomorrow are one press; Pick a day opens the date, any day from the start of the batch on. */
  const [first, setFirst] = React.useState<"today" | "tomorrow" | "pick">("today");
  const [day, setDay] = React.useState("");
  const [today] = React.useState(() => localDate(Date.now()));
  const joins = first === "today" ? today : first === "tomorrow" ? addDays(today, 1) : day;
  // Follows the access until it is touched: a lectures only student has no OPD.
  const [opdPick, setOpdPick] = React.useState<boolean | null>(null);
  const opd = opdPick ?? scope === "full";
  const [opdSaid, setOpdSaid] = React.useState<"on" | "failed" | null>(null);
  const [rows, setRows] = React.useState<AddRow[] | null>(null);
  const [invalid, setInvalid] = React.useState<string[]>([]);
  const [unmatched, setUnmatched] = React.useState<NameMatch[]>([]);
  const [review, setReview] = React.useState<{ rows: ReviewRow[]; unmatched: NameMatch[]; emailCount: number } | null>(null);
  const [fault, setFault] = React.useState<string | null>(null);
  const count = pasteCount(text);
  const typed = Boolean(text.trim()) && text !== initialText;
  React.useEffect(() => onTyped?.(typed), [onTyped, typed]);
  const cohortName = cohorts.find((c) => c.id === cohortId)?.name ?? "the batch";

  if (!cohorts.length) return <p className="text-sm text-muted-foreground">Create a batch first.</p>;

  /** The one write path: run the add and show what happened. */
  const finish = (r: { error: string | null; rows: AddRow[]; invalid: string[]; unmatched: NameMatch[]; opd?: "on" | "failed" }) => {
    setOpdSaid(r.opd ?? null);
    setUnmatched(r.unmatched);
    if (r.error) {
      setRows(r.unmatched.length ? [] : null);
      return void toast.error(r.error);
    }
    setRows(r.rows);
    setInvalid(r.invalid);
    setReview(null);
    const ok = r.rows.filter((x) => x.outcome !== "failed").length;
    toast.success(`${ok} ${ok === 1 ? "person" : "people"} in ${cohorts.find((c) => c.id === cohortId)?.name ?? "the batch"}`);
    setText("");
    router.refresh();
  };

  const runAdd = async () => {
    setFault(null);
    const r = await addPeopleFromPaste(cohortId, text, { sendEmail: mail, scope, joinsOn: joins || null, opd }).catch(() => null);
    if (!r) return setFault(`The connection dropped. Some may be added. Press Add again: nobody is added twice${mail ? ", but anyone not signed in gets a new login email and only the newest link works" : ""}.`);
    finish(r);
  };

  /** One person goes straight through. Two or more review first, then confirm. */
  const submit = () =>
    start(async () => {
      if (count <= 1) {
        await runAdd();
        return;
      }
      setFault(null);
      const p = await previewPeopleFromPaste(cohortId, text, { sendEmail: mail }).catch(() => null);
      if (!p) return setFault("The connection dropped. Nothing was added. Try again.");
      if (p.error) return void toast.error(p.error);
      setRows(null);
      setInvalid([]);
      setReview({ rows: p.rows, unmatched: p.unmatched, emailCount: p.emailCount });
    });

  const toAdd = review ? review.rows.filter((r) => r.outcome === "new" || r.outcome === "existing").length : 0;

  const unmatchedBlock = (list: NameMatch[]) =>
    list.length ? (
      <div className="mt-2 text-caption">
        <p className="font-semibold text-destructive">Not added. Paste their email instead:</p>
        <ul className="mt-1 list-disc pl-5">
          {list.map((u) => (
            <li key={u.name}>
              {u.name} <span className="text-muted-foreground">({u.reason === "more-than-one" ? "more than one person has this name" : "no one on VIBHA has this name"})</span>
            </li>
          ))}
        </ul>
      </div>
    ) : null;

  return (
    <div className="space-y-4">
      {review ? (
        <div className="space-y-3">
          <div className="rounded-2xl border-2 border-foreground bg-card p-3">
            <p className="text-sm font-bold">Check before anything is added</p>
            <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
              <li>
                Batch: <span className="font-semibold text-foreground">{cohortName}</span>
              </li>
              <li>
                Access: <span className="font-semibold text-foreground">{scope === "full" ? "Full platform" : "Lectures only"}</span>
              </li>
              <li>
                First day: <span className="font-semibold text-foreground">{joins ? formatDateIST(joins) : "Not picked, every class counts"}</span>
              </li>
              <li>
                Login emails: <span className="font-semibold text-foreground">{mail ? `${review.emailCount} ${review.emailCount === 1 ? "link" : "links"}` : "off"}</span>
              </li>
            </ul>
          </div>

          <ul className="max-h-72 space-y-1 overflow-y-auto text-sm">
            {review.rows.map((r) => (
              <li key={r.email} className="flex flex-wrap items-center gap-x-2 border-b border-foreground/10 py-1.5 last:border-0">
                {r.outcome === "new" ? (
                  <Plus className="size-4 text-link" aria-hidden />
                ) : r.outcome === "duplicate" ? (
                  <AlertTriangle className="size-4 text-muted-foreground" aria-hidden />
                ) : (
                  <Check className={cn("size-4", r.outcome === "already" ? "text-muted-foreground" : "text-link")} aria-hidden />
                )}
                <span className="min-w-0 flex-1 truncate font-medium">{r.email}</span>
                <span className="text-caption text-muted-foreground">{REVIEW_OUTCOME[r.outcome]}</span>
              </li>
            ))}
          </ul>

          {unmatchedBlock(review.unmatched)}

          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={() => start(async () => runAdd())} disabled={pending || !toAdd}>
              {pending ? <Loader2 className="animate-spin" aria-hidden /> : <Plus aria-hidden />}
              Add {toAdd} {toAdd === 1 ? "person" : "people"}
            </Button>
            <Button type="button" variant="outline" onClick={() => (setFault(null), setReview(null))} disabled={pending}>
              Edit list
            </Button>
          </div>
        </div>
      ) : (
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor={`${idPrefix}-emails`}>Names or emails</Label>
            <Textarea
              id={`${idPrefix}-emails`}
              rows={4}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={"priya@gmail.com\nAarav Mehta\nneha@outlook.com"}
              className="font-mono text-sm"
            />
            <p className="text-caption text-muted-foreground">One per line or comma-separated. New people need an email; names find people already on VIBHA.</p>
          </div>
          {!defaultCohortId || pickCohort ? (
            <div className="space-y-1.5">
              <Label htmlFor={`${idPrefix}-cohort`}>Batch</Label>
              <select id={`${idPrefix}-cohort`} className={field} value={cohortId} onChange={(e) => setCohortId(e.target.value)}>
                {cohorts.length > 1 ? <option value="">Pick the batch</option> : null}
                {cohorts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          ) : null}
          <fieldset className="space-y-1.5">
            <legend className="text-sm font-semibold">First day</legend>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  ["today", "Today"],
                  ["tomorrow", "Tomorrow"],
                  ["pick", "Pick a day"],
                ] as const
              ).map(([v, l]) => (
                <button key={v} type="button" onClick={() => setFirst(v)} aria-pressed={first === v} className={cn("min-h-11 rounded-md border-2 border-foreground px-1 text-sm font-semibold", first === v ? "bg-foreground text-background" : "bg-card")}>
                  {l}
                </button>
              ))}
            </div>
            {first === "pick" ? <Input id={`${idPrefix}-joins`} type="date" aria-label="First day" value={day} onChange={(e) => setDay(e.target.value)} /> : null}
            <p className="text-caption text-muted-foreground">Nothing before this day counts: no attendance, leave, OPD or reminders.</p>
          </fieldset>
          <fieldset className="space-y-1.5">
            <legend className="text-sm font-semibold">Access for new accounts</legend>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ["lectures_only", "Lectures only"],
                  ["full", "Full platform"],
                ] as const
              ).map(([v, l]) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setScope(v)}
                  aria-pressed={scope === v}
                  className={cn("h-10 rounded-md border-2 border-foreground text-sm font-semibold pointer-coarse:h-11", scope === v ? "bg-foreground text-background" : "bg-card")}
                >
                  {l}
                </button>
              ))}
            </div>
          </fieldset>
          <label className="flex min-h-11 items-center gap-2 text-sm font-medium">
            <input type="checkbox" className="size-5 accent-[#1d44d8]" checked={mail} onChange={(e) => setMail(e.target.checked)} />
            Send login email now
          </label>
          <label className="flex min-h-11 items-center gap-2 text-sm font-medium">
            <input type="checkbox" className="size-5 accent-[#1d44d8]" checked={opd} onChange={(e) => setOpdPick(e.target.checked)} />
            Does OPD
          </label>
          {!cohortId ? <p className="text-caption font-semibold">Pick the batch first.</p> : first === "pick" && !day ? <p className="text-caption font-semibold">Pick their first day.</p> : null}
          <Button type="submit" disabled={pending || !count || !cohortId || !joins}>
            {pending ? <Loader2 className="animate-spin" aria-hidden /> : <Plus aria-hidden />}
            {pending ? "Checking…" : count === 1 ? "Add 1 person" : count ? `Review ${count} people` : "Add people"}
          </Button>
        </form>
      )}

      <SaveError message={fault} />

      {rows ? (
        <div className="rounded-2xl border-2 border-foreground bg-card p-3" role="status">
          <p className="text-sm font-bold">{rows.length ? "Done" : "Nothing added"}</p>
          {opdSaid === "on" ? (
            <p className="text-sm">
              They are on the OPD list.{" "}
              <Link href="/admin/clinic/opd-board" className="font-semibold text-link underline underline-offset-4">
                Add an OPD day
              </Link>
            </p>
          ) : opdSaid === "failed" ? (
            <p className="text-sm font-semibold text-destructive">They were added, but not everyone could be put on the OPD list. Do it on the OPD page.</p>
          ) : null}
          <ul className="mt-2 max-h-72 space-y-1 overflow-y-auto text-sm">
            {rows.map((r) => (
              <li key={r.email} className="flex flex-wrap items-center gap-x-2 border-b border-foreground/10 py-1.5 last:border-0">
                {r.outcome === "failed" ? <X className="size-4 text-destructive" aria-hidden /> : <Check className="size-4 text-link" aria-hidden />}
                <span className="min-w-0 flex-1 truncate font-medium">{r.email}</span>
                <span className="text-caption text-muted-foreground">
                  {OUTCOME[r.outcome]}
                  {r.mailed ? " · login link sent" : ""}
                </span>
                {r.reason ? <span className="basis-full pl-6 text-caption text-destructive">{r.reason}</span> : null}
              </li>
            ))}
          </ul>
          {invalid.length ? <p className="mt-2 text-caption text-destructive">Skipped (not emails): {invalid.join(", ")}</p> : null}
          {unmatchedBlock(unmatched)}
        </div>
      ) : null}
    </div>
  );
}

/* ---------------------------------------------------------- cohort settings */
export function CohortSettings({ cohort }: { cohort: { id: string; name: string; status: string; starts_on: string | null; ends_on: string | null } }) {
  const router = useRouter();
  const [pending, start] = React.useTransition();
  const [name, setName] = React.useState(cohort.name);
  const [status, setStatus] = React.useState(cohort.status);
  const [startsOn, setStartsOn] = React.useState(cohort.starts_on ?? "");
  const [endsOn, setEndsOn] = React.useState(cohort.ends_on ?? "");
  return (
    <form
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-end"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await updateCohort(cohort.id, { name, ...(cohort.status === "ended" ? {} : { status }), startsOn, endsOn });
          if (r.error) return void toast.error(r.error);
          toast.success("Saved");
          router.refresh();
        });
      }}
    >
      <div className="space-y-1.5">
        <Label htmlFor="c-name">Name</Label>
        <Input id="c-name" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="c-status">Status</Label>
        <select id="c-status" className={field} value={status} disabled={cohort.status === "ended"} onChange={(e) => setStatus(e.target.value)}>
          <option value="upcoming">Upcoming</option>
          <option value="active">Running</option>
          {/* Ending is its own button (two choices), so this only shows it. */}
          {cohort.status === "ended" ? <option value="ended">Ended</option> : null}
        </select>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="c-start">Starts</Label>
        <Input id="c-start" type="date" value={startsOn} onChange={(e) => setStartsOn(e.target.value)} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="c-end">Ends</Label>
        <Input id="c-end" type="date" value={endsOn} onChange={(e) => setEndsOn(e.target.value)} />
      </div>
      <Button type="submit" variant="outline" disabled={pending}>
        {pending ? <Loader2 className="animate-spin" aria-hidden /> : <Check aria-hidden />} Save
      </Button>
    </form>
  );
}

/* -------------------------------------------------- which lectures it sees */
function groupLessons(lessons: Lesson[]) {
  const groups = new Map<string, { label: string; items: Lesson[] }>();
  for (const l of lessons) {
    const key = `${l.course_id}|${l.week ?? 0}`;
    if (!groups.has(key)) groups.set(key, { label: `${l.course_title}${l.week ? ` · Week ${l.week}` : ""}`, items: [] });
    groups.get(key)!.items.push(l);
  }
  return [...groups.values()];
}

export function LessonSharing({ cohortId, cohortName, lessons, sharedIds }: { cohortId: string; cohortName: string; lessons: Lesson[]; sharedIds: string[] }) {
  const router = useRouter();
  const [shared, setShared] = React.useState(() => new Set(sharedIds));
  const sharedRef = React.useRef(shared);
  const busyRef = React.useRef(false);
  const [pending, setPending] = React.useState(false);
  const [err, setErr] = React.useState<string | null>(null);
  const [savedLine, setSavedLine] = React.useState<string | null>(null);
  const title = (ids: string[]) => (ids.length === 1 ? (lessons.find((l) => l.id === ids[0])?.title ?? "1 lecture") : `${ids.length} lectures`);
  /**
   * Ticks change on the tap and save at once (no Apply step). The line by the
   * count says when it is saved, with the count read back from the database;
   * every change also offers Undo, so "Share none" is never a disaster.
   */
  const apply = (ids: string[], on: boolean, isUndo = false) => {
    if (busyRef.current) return;
    // Only what actually changes (so Undo puts back exactly this).
    const change = ids.filter((id) => sharedRef.current.has(id) !== on);
    if (!change.length) return;
    setErr(null);
    setSavedLine(null);
    const prev = new Set(sharedRef.current);
    const next = new Set(sharedRef.current);
    for (const id of change) {
      if (on) next.add(id);
      else next.delete(id);
    }
    sharedRef.current = next;
    setShared(next);
    busyRef.current = true;
    setPending(true);
    void (async () => {
      const r: { error: string | null; sharedCount?: number } = await setCohortLessons(cohortId, change, on).catch(() => ({ error: SAVE_FAILED }));
      busyRef.current = false;
      setPending(false);
      if (r.error) {
        sharedRef.current = prev;
        setShared(prev);
        setErr(`Not saved, the ticks went back. ${r.error}`);
        return;
      }
      const n = typeof r.sharedCount === "number" ? r.sharedCount : next.size;
      setSavedLine(`Saved. ${cohortName} now has ${n} ${n === 1 ? "lecture" : "lectures"}.`);
      router.refresh();
      if (isUndo) return;
      toast.success(`${on ? "Shared" : "Stopped sharing"}: ${title(change)}. ${on ? `${cohortName} can watch ${change.length === 1 ? "it" : "them"} now.` : `${cohortName} can no longer watch ${change.length === 1 ? "it" : "them"}, in the app too.`}`, {
        duration: 8000,
        action: { label: "Undo", onClick: () => apply(change, !on, true) },
      });
    })();
  };
  const all = lessons.map((l) => l.id);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <p className="mr-auto text-sm text-muted-foreground">
          <span className="font-bold text-foreground">{shared.size}</span> of {lessons.length} lectures shared with {cohortName}
        </p>
        {pending ? (
          <span role="status" className="inline-flex w-full items-center gap-1.5 text-caption font-semibold text-muted-foreground">
            <Loader2 className="size-3.5 animate-spin" aria-hidden /> Saving
          </span>
        ) : savedLine ? (
          <SavedMark className="w-full">{savedLine}</SavedMark>
        ) : (
          <p className="w-full text-caption text-muted-foreground">Every tick saves at once. There is nothing else to press.</p>
        )}
        <SaveError message={err} className="w-full" />
        <Button type="button" size="sm" variant="outline" onClick={() => apply(all, true)}>
          <Plus aria-hidden /> Share all
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => apply(all, false)}>
          <Minus aria-hidden /> Share none
        </Button>
      </div>
      {groupLessons(lessons).map((g) => {
        const ids = g.items.map((l) => l.id);
        const allOn = ids.every((id) => shared.has(id));
        return (
          <section key={g.label} className="rounded-2xl border-2 border-foreground bg-card">
            <header className="flex items-center justify-between gap-2 border-b-2 border-foreground/15 px-4 py-2.5">
              <h3 className="text-sm font-bold">{g.label}</h3>
              <button type="button" className="text-caption font-semibold text-link" onClick={() => apply(ids, !allOn)}>
                {allOn ? "Unshare week" : "Share week"}
              </button>
            </header>
            <ul>
              {g.items.map((l) => {
                const on = shared.has(l.id);
                return (
                  <li key={l.id} className="border-b border-foreground/10 last:border-0">
                    <label className="flex cursor-pointer items-center gap-3 px-4 py-2.5">
                      <input type="checkbox" className="size-4 accent-[#1d44d8]" checked={on} onChange={(e) => apply([l.id], e.target.checked)} />
                      <span className="min-w-0 flex-1 text-sm font-medium">{l.title}</span>
                      {l.status && l.status !== "unlocked" ? <span className="text-caption text-muted-foreground">{l.status === "live" ? "Locked" : "Hidden"}</span> : null}
                    </label>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------ member row */
export function MemberActions({ cohortId, userId, email, setUp, firstDay }: { cohortId: string; userId: string; email: string; setUp: boolean; /** The first day picked for them in this batch; null when none was. */ firstDay?: string | null }) {
  const router = useRouter();
  const [pending, start] = React.useTransition();
  // Remove answers on the tap; if it fails the buttons come back with a line saying why.
  const [removed, setRemoved] = React.useState(false);
  const [asking, setAsking] = React.useState(false);
  const [err, setErr] = React.useState<string | null>(null);
  const [day, setDay] = React.useState(firstDay ?? "");
  const saveDay = (next: string) => {
    if (!next || next === firstDay) return;
    setDay(next);
    setErr(null);
    start(async () => {
      const r = await setJoinDay(cohortId, userId, next).catch(() => ({ error: SAVE_FAILED }));
      if (r.error) {
        setDay(firstDay ?? "");
        return setErr(`First day not changed. ${r.error}`);
      }
      toast.success(`${email} starts on ${formatDateIST(next)}.`);
      router.refresh();
    });
  };
  if (removed) {
    return (
      <span role="status" className="text-xs font-semibold text-muted-foreground">
        Removed from this batch
      </span>
    );
  }
  return (
    <span className="flex flex-wrap items-center gap-1.5">
      <Link href={`/admin/students/${userId}?tab=access`} className="inline-flex h-8 items-center gap-1 rounded-md border-2 border-foreground px-2.5 text-xs font-semibold" aria-label={`Access for ${email}`}>
        <Settings2 className="size-3.5" aria-hidden /> Access
      </Link>
      {firstDay !== undefined ? (
        <label className="inline-flex h-8 items-center gap-1.5 rounded-md border-2 border-foreground px-2 text-xs font-semibold">
          First day
          <input type="date" value={day} disabled={pending} onChange={(e) => setDay(e.target.value)} onBlur={(e) => saveDay(e.target.value)} className="bg-transparent text-xs" />
        </label>
      ) : null}
      {!setUp ? (
        <button
          type="button"
          disabled={pending}
          onClick={() => setAsking(true)}
          className="inline-flex h-8 items-center gap-1 rounded-md border-2 border-foreground px-2.5 text-xs font-semibold"
        >
          <Mail className="size-3.5" aria-hidden /> Send link
        </button>
      ) : null}
      <AskSendLogin
        open={asking}
        name=""
        email={email}
        onSend={() => {
          setAsking(false);
          start(async () => {
            const r = await sendLoginLink(email).catch(() => ({ error: "Could not reach the server. Try again." }));
            if (r.error) toast.error(r.error);
            else toast.success(`Login link sent to ${email}`);
          });
        }}
        onClose={() => setAsking(false)}
      />
      <button
        type="button"
        disabled={pending}
        aria-label={`Remove ${email} from this batch`}
        onClick={() => {
          // No question first: the account stays and only the membership goes, so Undo puts it back exactly.
          setErr(null);
          setRemoved(true);
          start(async () => {
            const r: { error: string | null; was?: RemovedMembership } = await removeFromCohort(cohortId, userId).catch(() => ({ error: SAVE_FAILED }));
            if (r.error) {
              setRemoved(false);
              setErr(`Still in this batch. ${r.error}`);
              return;
            }
            router.refresh();
            const was = r.was;
            if (!was) return;
            toast.success(`${email} removed from this batch. Their account stays.`, {
              duration: 8000,
              action: {
                label: "Undo",
                onClick: () =>
                  start(async () => {
                    const back = await restoreToCohort(cohortId, userId, was).catch(() => ({ error: SAVE_FAILED }));
                    if (back.error) return void toast.error(back.error);
                    setRemoved(false);
                    router.refresh();
                  }),
              },
            });
          });
        }}
        className="inline-grid size-8 place-items-center rounded-md border-2 border-destructive text-destructive"
      >
        <UserMinus className="size-3.5" aria-hidden />
      </button>
      <SaveError message={err} className="w-full" />
    </span>
  );
}

/* -------------------------------------------------- one person's access */
const V2_SECTION = "min-w-0 border-t border-[var(--ds-hairline)] py-5 first:border-t-0 first:pt-0";

export function PersonAccess({
  userId,
  cohorts,
  cohortIds,
  scope,
  lessons,
  grantIds,
  cohortLessonIds,
  cohortLinks,
  name = "They",
  detailsConfirmed,
  v2 = false,
}: {
  userId: string;
  cohorts: CohortOpt[];
  cohortIds: string[];
  scope: string;
  lessons: Lesson[];
  grantIds: string[];
  cohortLessonIds: string[];
  /** Their cohorts and the lectures each shares, so the list can say where each lecture comes from. */
  cohortLinks?: { id: string; name: string; lessonIds: string[] }[];
  /** First name, for "Asha has 1 lecture right now". */
  name?: string;
  detailsConfirmed: boolean;
  /** Admin v2: sections split by hairlines (no boxes), quiet toggles, 44px targets on touch. Class names only. */
  v2?: boolean;
}) {
  const router = useRouter();
  const [pending, start] = React.useTransition();
  const [mine, setMine] = React.useState(() => new Set(cohortIds));
  const [grants, setGrants] = React.useState(() => new Set(grantIds));
  const [sc, setSc] = React.useState(scope === "lectures_only" ? "lectures_only" : "full");
  const fromCohort = new Set(cohortLessonIds);
  // Every change shows at once; a failed save puts it back and says why under its section.
  const [err, setErr] = React.useState<{ where: "cohorts" | "scope" | "lessons" | "details"; text: string } | null>(null);
  const fail = (where: "cohorts" | "scope" | "lessons" | "details", e: string) => setErr({ where, text: `Not saved, it went back. ${e}` });
  const [lessonBusy, setLessonBusy] = React.useState(false);
  // Undo runs from a toast after later renders: it reads the latest list, never the one from when the toast opened.
  const grantsRef = React.useRef(grants);
  const busyRef = React.useRef(false);
  React.useEffect(() => {
    grantsRef.current = grants;
  }, [grants]);
  const [savedLine, setSavedLine] = React.useState<string | null>(null);
  const links = React.useMemo(() => {
    const m = new Map<string, string[]>();
    if (cohortLinks) for (const c of cohortLinks) m.set(c.id, c.lessonIds);
    // Older callers: only the ids, under one "their cohort" name.
    else if (cohortLessonIds.length) m.set("_", cohortLessonIds);
    return m;
  }, [cohortLinks, cohortLessonIds]);
  const myCohorts = React.useMemo(() => (cohortLinks ? cohortLinks.map((c) => ({ id: c.id, name: c.name })) : cohortLessonIds.length ? [{ id: "_", name: "Their batch" }] : []), [cohortLinks, cohortLessonIds]);
  const held: HeldLecture[] = React.useMemo(() => heldLectures({ lessons, myCohorts, links, grants }), [lessons, myCohorts, links, grants]);
  const countLine = (n: number) => `${name} now has ${n} ${n === 1 ? "lecture" : "lectures"}`;

  /**
   * Give or take away lectures for this person. The list changes on the tap
   * and saves at once; the line beside the heading says when it is saved and
   * how many lectures they have now (read back from the database), with Undo.
   */
  const changeGrant = (ids: string[], give: boolean, title: string, isUndo = false) => {
    if (busyRef.current || !ids.length) return;
    setErr(null);
    setSavedLine(null);
    const before = new Set(grantsRef.current);
    const next = new Set(grantsRef.current);
    for (const id of ids) {
      if (give) next.add(id);
      else next.delete(id);
    }
    grantsRef.current = next;
    setGrants(next);
    busyRef.current = true;
    setLessonBusy(true);
    void (async () => {
      const r: { error: string | null; openCount?: number; stillViaCohort?: string[] } = await setPersonLessons(userId, ids, give).catch(() => ({ error: SAVE_FAILED }));
      busyRef.current = false;
      setLessonBusy(false);
      if (r.error) {
        grantsRef.current = before;
        setGrants(before);
        fail("lessons", r.error);
        return;
      }
      const n = typeof r.openCount === "number" ? r.openCount : heldLectures({ lessons, myCohorts, links, grants: next }).filter((h) => h.open).length;
      const still = r.stillViaCohort?.length ? " It stays open through their batch." : "";
      setSavedLine(`Saved. ${countLine(n)}.`);
      router.refresh();
      if (isUndo) return;
      toast.success(`${give ? "Given" : "Taken away"}: ${title}. ${countLine(n)}.${still}`, {
        duration: 8000,
        action: { label: "Undo", onClick: () => changeGrant(ids, !give, title, true) },
      });
    })();
  };

  return (
    <div className={v2 ? "flex min-w-0 flex-col" : "space-y-6"}>
      <section className={v2 ? V2_SECTION : "rounded-2xl border-2 border-foreground bg-card p-4"}>
        <h2 className={v2 ? "type-h3" : "text-base font-bold"}>Batches</h2>
        <p className={v2 ? "type-small text-muted-foreground" : "text-caption text-muted-foreground"}>They watch the lectures shared with any batch ticked here.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {cohorts.map((c) => {
            const on = mine.has(c.id);
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={on}
                aria-busy={pending || undefined}
                onClick={() => {
                  if (pending) return;
                  setErr(null);
                  const prev = mine;
                  const next = new Set(mine);
                  if (on) next.delete(c.id);
                  else next.add(c.id);
                  setMine(next);
                  start(async () => {
                    const r = await setPersonCohorts(userId, [...next]).catch(() => ({ error: SAVE_FAILED }));
                    if (r.error) {
                      setMine(prev);
                      fail("cohorts", r.error);
                    } else router.refresh();
                  });
                }}
                data-keep={v2 ? "" : undefined}
                className={
                  v2
                    ? cn("inline-flex min-h-11 items-center gap-1.5 rounded-md border px-3 type-small font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring lg:pointer-fine:min-h-9", on ? "border-foreground bg-foreground text-background" : "border-[var(--ds-card-line)] bg-background hover:bg-[var(--ds-tint)]")
                    : cn("inline-flex h-10 items-center gap-1.5 rounded-full border-2 border-foreground px-4 text-sm font-semibold", on ? "bg-brand text-brand-foreground" : "bg-card")
                }
              >
                {on ? <Check className="size-4" aria-hidden /> : <Plus className="size-4" aria-hidden />} {c.name}
              </button>
            );
          })}
        </div>
        <SaveError message={err?.where === "cohorts" ? err.text : null} className="mt-2" />
      </section>

      <section className={v2 ? V2_SECTION : "rounded-2xl border-2 border-foreground bg-card p-4"}>
        <h2 className={v2 ? "type-h3" : "text-base font-bold"}>What they can open</h2>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:max-w-md">
          {(
            [
              ["lectures_only", "Lectures only"],
              ["full", "Full platform"],
            ] as const
          ).map(([v, l]) => (
            <button
              key={v}
              type="button"
              aria-pressed={sc === v}
              aria-busy={pending || undefined}
              onClick={() => {
                if (pending || sc === v) return;
                setErr(null);
                const prev = sc;
                setSc(v);
                start(async () => {
                  const r = await setPersonScope(userId, v).catch(() => ({ error: SAVE_FAILED }));
                  if (r.error) {
                    setSc(prev);
                    fail("scope", r.error);
                  }
                  // Saved: the pressed button already says so, and one tap on the other is the undo.
                });
              }}
              data-keep={v2 ? "" : undefined}
              className={
                v2
                  ? cn("min-h-11 rounded-md border type-small font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring lg:pointer-fine:min-h-9", sc === v ? "border-foreground bg-foreground text-background" : "border-[var(--ds-card-line)] bg-background hover:bg-[var(--ds-tint)]")
                  : cn("h-10 rounded-xl border-2 border-foreground text-sm font-semibold", sc === v ? "bg-foreground text-background" : "bg-card")
              }
            >
              {l}
            </button>
          ))}
        </div>
        <SaveError message={err?.where === "scope" ? err.text : null} className="mt-2" />
        <p className={v2 ? "mt-2 type-small text-muted-foreground" : "mt-2 text-caption text-muted-foreground"}>Lectures only: Home, Lectures, Notes and Games. Full platform adds Practice, Journal, Wall and Medicines.</p>
      </section>

      <section className={v2 ? V2_SECTION : "rounded-2xl border-2 border-foreground bg-card p-4"} aria-busy={lessonBusy || undefined}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h2 className={v2 ? "type-h3" : "text-base font-bold"}>Lectures</h2>
          {lessonBusy ? (
            <span role="status" className="inline-flex items-center gap-1.5 text-caption font-semibold text-muted-foreground">
              <Loader2 className="size-3.5 animate-spin" aria-hidden /> Saving
            </span>
          ) : savedLine ? (
            <SavedMark>{savedLine}</SavedMark>
          ) : null}
        </div>
        <p className={v2 ? "type-small text-muted-foreground" : "text-caption text-muted-foreground"}>Every change saves at once. There is nothing else to press.</p>
        <div className="mt-3">
          <HeldLectureList v2={v2} held={held} name={name} busy={lessonBusy} onTakeAway={(h) => changeGrant([h.id], false, h.title)} />
        </div>
        <SaveError message={err?.where === "lessons" ? err.text : null} className="mt-2" />
        <details className="mt-4 group/give">
          <summary className={cn("inline-flex min-h-11 cursor-pointer list-none items-center gap-1 font-semibold text-link outline-none focus-visible:ring-2 focus-visible:ring-ring lg:pointer-fine:min-h-9 [&::-webkit-details-marker]:hidden", v2 ? "type-small" : "text-sm")}>
            <Plus className="size-4" aria-hidden /> Give a lecture their batch doesn&apos;t have
          </summary>
          <ul className={v2 ? "mt-2 max-h-96 overflow-y-auto border-y border-[var(--ds-hairline)]" : "mt-2 max-h-96 overflow-y-auto"}>
            {lessons.map((l) => {
              const viaCohort = fromCohort.has(l.id);
              const on = viaCohort || grants.has(l.id);
              return (
                <li key={l.id} className={v2 ? "border-b border-[var(--ds-hairline)] last:border-0" : "border-b border-foreground/10 last:border-0"}>
                  <label className={cn("flex items-center gap-3", v2 ? "min-h-12 py-2" : "py-2", viaCohort ? "cursor-default" : "cursor-pointer")}>
                    <input
                      type="checkbox"
                      className="size-4 accent-[#1d44d8]"
                      checked={on}
                      disabled={viaCohort || lessonBusy}
                      onChange={(e) => changeGrant([l.id], e.target.checked, l.title)}
                    />
                    <span className={v2 ? "min-w-0 flex-1 type-small" : "min-w-0 flex-1 text-sm"}>
                      <span className={v2 ? "font-semibold [overflow-wrap:anywhere]" : "font-medium"}>{l.title}</span>
                      <span className={v2 ? "block text-muted-foreground [overflow-wrap:anywhere]" : "block text-caption text-muted-foreground"}>
                        {l.course_title}
                        {l.week ? ` · Week ${l.week}` : ""}
                        {viaCohort ? " · from their batch" : grants.has(l.id) ? " · given to them" : ""}
                      </span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </details>
      </section>

      {detailsConfirmed ? (
        <Button
          className={v2 ? "mt-6 self-start" : undefined}
          type="button"
          variant="outline"
          size="sm"
          disabled={pending}
          onClick={() =>
            start(async () => {
              const r = await reopenDetails(userId).catch(() => ({ error: SAVE_FAILED }));
              if (r.error) setErr({ where: "details", text: r.error });
              else {
                toast.success("They'll be asked to check their details next time they open VIBHA");
                router.refresh();
              }
            })
          }
        >
          Ask them to fill their details again
        </Button>
      ) : null}
      <SaveError message={err?.where === "details" ? err.text : null} className="mt-2" />
    </div>
  );
}
