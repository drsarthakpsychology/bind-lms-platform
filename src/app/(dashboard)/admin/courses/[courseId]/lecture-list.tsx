"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GripVertical, MoreHorizontal, Plus } from "lucide-react";
import { toast } from "sonner";

import { ListFinder, useListFind } from "@/components/admin/list-finder";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { FindChip } from "@/lib/admin/find";
import { defaultRecordingChoice, liveCohorts, type CourseCohortLite } from "@/lib/cohorts/rules";
import { formatDueIST, type TaskDefault } from "@/lib/course/task-default";
import { cn } from "@/lib/utils";
import { TaskCountsLink, type TaskCountsV2 } from "../../_v2/courses";
import { PrepLine, type PrepState } from "./prep-line";
import { Empty, Status, btn, control, type Tone } from "../../_v2/kit";
import { saveLessonOrder } from "./actions";
import { AssignmentToggle } from "./assignment-toggle";
import { DeleteLessonDialog } from "./delete-lesson-button";
import { LectureEditor } from "./edit-lesson";
import { inOrder, moveLecture, moveToPlace, orderChanges, placeWords, stepLecture, type Slot } from "./lecture-order-edit";
import { LessonCohortChips, LessonCohortEditor } from "./lesson-cohorts";
import { LessonForm } from "./lesson-form";
import { LessonStatusToggle, type LessonStatus } from "./lesson-status-toggle";
import { MoveToDialog } from "./move-to";

/**
 * A course's lectures, the main part of the course editor. One list grouped
 * by week. Each row says what students can see and carries the one control
 * used most (who can see it); everything else about a lecture opens under its
 * row with Edit. The order changes by dragging the handle, by the arrow keys
 * on the handle, or by "Move to" for an exact week and place; the list moves
 * at once and one save follows, with Undo on the toast.
 */

export type EditorLecture = {
  id: string;
  title: string;
  description: string;
  week: number;
  /** Its number in the course (order_index). */
  order: number;
  status: LessonStatus;
  video: "none" | "ready" | "processing" | "failed";
  /** The lecture's task, when it has one. */
  task: { published: boolean; kindLabel: string } | null;
  /** Marked as needing a task, but none is set up yet. */
  needsTask: boolean;
  /** Cohort ids that can watch it. */
  sharedWith: string[];
  counts?: TaskCountsV2;
  /** It opens by itself at this time (ISO). */
  opensAt?: string | null;
  /** That time has come and only the video is awaited. */
  opensWhenReady?: boolean;
  /** Its video, or a new one for it, is on its way. */
  prep?: PrepState | null;
};

const VIDEO: Record<EditorLecture["video"], { label: string; tone: Tone } | null> = {
  ready: null,
  none: { label: "No video", tone: "warn" },
  processing: { label: "Being prepared, ready in some hours", tone: "info" },
  failed: { label: "Video upload failed", tone: "alert" },
};

/** `?show=` values: hidden, soon, novideo, task. */
export const LECTURE_CHIPS: FindChip<EditorLecture>[] = [
  { id: "all", label: "All" },
  { id: "hidden", label: "Hidden", test: (l) => l.status === "hidden" },
  { id: "soon", label: "Coming soon", test: (l) => l.status === "live" },
  { id: "novideo", label: "No video", test: (l) => l.video === "none" || l.video === "failed" },
  { id: "task", label: "Task to set up", test: (l) => l.needsTask && !l.task },
];
const asPerson = (l: EditorLecture) => ({ name: l.title });
const NOUN = { one: "lecture", many: "lectures" };
const SAVE_AFTER_MS = 600;

type Drop = { week: number; beforeId: string | null };

export function LectureList({
  courseId,
  lectures,
  cohorts,
  cohortFilter: cohortFirst = null,
  canWrite,
  taskDefault,
  find: findFirst,
  addFirst = false,
}: {
  courseId: string;
  lectures: EditorLecture[];
  /** This course's cohorts. Empty when it has none (or the cohort tables are not there). */
  cohorts: CourseCohortLite[];
  /** `?cohort=`: a cohort id, or "none" for lectures no cohort can see. */
  cohortFilter?: string | null;
  canWrite: boolean;
  taskDefault?: TaskDefault;
  find?: { query?: string | null; chip?: string | null };
  /** `?add=video` (Upload a video file on the Files page): the form is open. */
  addFirst?: boolean;
}) {
  const router = useRouter();

  /* ---------------------------------------------------------- order */
  // The order on screen: the server's, or the admin's own until its save comes back in fresh rows.
  const server = React.useMemo<Slot[]>(() => inOrder(lectures.map((l) => ({ id: l.id, week: l.week, order: l.order }))), [lectures]);
  const [draft, setDraft] = React.useState<Slot[] | null>(null);
  const [seen, setSeen] = React.useState(lectures);
  // A move is waiting to be saved, or its save is running.
  const [unsaved, setUnsaved] = React.useState(false);
  const timer = React.useRef<number | null>(null);
  const [orderError, setOrderError] = React.useState<string | null>(null);
  const [said, setSaid] = React.useState("");
  if (seen !== lectures) {
    setSeen(lectures);
    // Fresh rows: drop the draft unless a move is still waiting to be saved.
    if (draft && !unsaved) setDraft(null);
  }
  const slots = draft ?? server;
  const slotOf = React.useMemo(() => new Map(slots.map((s) => [s.id, s])), [slots]);
  const ordered = React.useMemo(
    () =>
      lectures
        .map((l) => {
          const s = slotOf.get(l.id);
          return s ? { ...l, week: s.week, order: s.order } : l;
        })
        .sort((a, b) => a.week - b.week || a.order - b.order || a.id.localeCompare(b.id)),
    [lectures, slotOf],
  );

  const latest = React.useRef({ server, draft });
  React.useEffect(() => {
    latest.current = { server, draft };
  });

  // The order the database holds as far as this screen knows: the rows it was
  // given, then every order that saved. Saves are worked out against this, never
  // against `server`, which only catches up after a refresh: an Undo pressed
  // while a save runs, or before its refresh lands, must still be sent.
  const saved = React.useRef<Slot[]>(server);
  // One save at a time. A move made while one runs is sent right after it.
  const inFlight = React.useRef(false);
  const again = React.useRef(false);
  React.useEffect(() => {
    // Fresh rows while nothing is waiting or running are the truth.
    if (!inFlight.current && timer.current === null) saved.current = server;
  }, [server]);

  /** Says "Moved to" with Undo, once the save has answered. */
  const moved = React.useRef<(() => void) | null>(null);
  const flush = React.useCallback(async () => {
    timer.current = null;
    if (inFlight.current) {
      again.current = true;
      return;
    }
    inFlight.current = true;
    try {
      do {
        again.current = false;
        const to = latest.current.draft;
        if (!to) break;
        const changes = orderChanges(saved.current, to);
        if (!changes.length) {
          if (timer.current === null) moved.current?.();
          continue;
        }
        const res = await saveLessonOrder(courseId, changes).catch(() => ({ error: "Could not reach the server, so the order was not saved. Check your internet and move it again." }));
        if (res.error) {
          // Back to the last order that saved, drop anything queued, and say what to do.
          if (timer.current !== null) window.clearTimeout(timer.current);
          timer.current = null;
          again.current = false;
          moved.current = null;
          toast.dismiss("lecture-order");
          setDraft(saved.current);
          setSaid("");
          setOrderError(res.error);
          break;
        }
        saved.current = to;
        // Only now: the order stands in the database. A newer move says its own line after its own save.
        if (!again.current && timer.current === null) moved.current?.();
      } while (again.current);
    } finally {
      inFlight.current = false;
    }
    // A newer move is waiting for its timer: it will save and refresh.
    if (timer.current !== null) return;
    setUnsaved(false);
    router.refresh();
  }, [courseId, router]);

  // Leaving the page with a move still waiting: send it now.
  const flushNow = React.useRef(flush);
  React.useEffect(() => {
    flushNow.current = flush;
  });
  React.useEffect(
    () => () => {
      if (timer.current !== null) {
        window.clearTimeout(timer.current);
        void flushNow.current();
      }
    },
    [],
  );

  const queue = React.useCallback(() => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => void flushNow.current(), SAVE_AFTER_MS);
  }, []);

  /** Show the new order now and save it in a moment. Saved: it says so and offers Undo. */
  const apply = React.useCallback(
    (next: Slot[], id: string, title: string) => {
      const before = slots;
      if (!orderChanges(before, next).length) return;
      setOrderError(null);
      setDraft(next);
      setUnsaved(true);
      const where = placeWords(next, id);
      moved.current = () => {
        moved.current = null;
        setSaid(`${title} moved to ${where}.`);
        toast.success(`Moved to ${where}.`, {
          id: "lecture-order",
          duration: 8000,
          action: {
            label: "Undo",
            onClick: () => {
              setDraft(before);
              setUnsaved(true);
              moved.current = () => {
                moved.current = null;
                setSaid(`${title} is back at ${placeWords(before, id)}.`);
              };
              queue();
            },
          },
        });
      };
      queue();
    },
    [slots, queue],
  );

  /* -------------------------------------------------------- filters */
  const [cohort, setCohort] = React.useState<string>(cohortFirst ?? "");
  const pickCohort = (v: string) => {
    setCohort(v);
    const p = new URLSearchParams(window.location.search);
    if (v) p.set("cohort", v);
    else p.delete("cohort");
    const s = p.toString();
    window.history.replaceState(null, "", s ? `${window.location.pathname}?${s}` : window.location.pathname);
  };
  const inCohort = React.useMemo(() => (!cohort ? ordered : cohort === "none" ? ordered.filter((l) => !l.sharedWith.length) : ordered.filter((l) => l.sharedWith.includes(cohort))), [ordered, cohort]);
  const find = useListFind({ items: inCohort, person: asPerson, chips: LECTURE_CHIPS, defaultChip: "all", initial: findFirst });
  const rows = find.rows;
  const unshared = React.useMemo(() => lectures.filter((l) => !l.sharedWith.length).length, [lectures]);
  const cohortName = cohort === "none" ? "no batch" : cohorts.find((c) => c.id === cohort)?.name;

  const weeks = React.useMemo(() => {
    const m = new Map<number, EditorLecture[]>();
    for (const l of rows) m.set(l.week, [...(m.get(l.week) ?? []), l]);
    return [...m.entries()].sort((a, b) => a[0] - b[0]);
  }, [rows]);
  const lastWeek = slots.length ? Math.max(...slots.map((s) => s.week)) : 1;

  /* ------------------------------------------------------- one open */
  const [adding, setAdding] = React.useState((lectures.length === 0 || addFirst) && canWrite);
  const [open, setOpen] = React.useState<string | null>(null);
  // An editor stays mounted once opened, so an upload running inside it is not cut off by closing it.
  const [opened, setOpened] = React.useState<ReadonlySet<string>>(() => new Set());
  const toggle = (id: string) => {
    setOpened((s) => (s.has(id) ? s : new Set(s).add(id)));
    setOpen((o) => (o === id ? null : id));
  };
  const [moving, setMoving] = React.useState<EditorLecture | null>(null);
  const [deleting, setDeleting] = React.useState<EditorLecture | null>(null);

  /* ----------------------------------------------------------- drag */
  const [dragId, setDragId] = React.useState<string | null>(null);
  const [drop, setDrop] = React.useState<Drop | null>(null);
  const endDrag = () => {
    setDragId(null);
    setDrop(null);
  };
  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const l = dragId ? lectures.find((x) => x.id === dragId) : null;
    if (l && drop) apply(moveLecture(slots, l.id, drop), l.id, l.title);
    endDrag();
  };
  const overRow = (e: React.DragEvent, l: EditorLecture, list: EditorLecture[], i: number) => {
    if (!dragId) return;
    e.preventDefault();
    e.stopPropagation();
    const box = e.currentTarget.getBoundingClientRect();
    const after = e.clientY > box.top + box.height / 2;
    const next: Drop = { week: l.week, beforeId: after ? (list[i + 1]?.id ?? null) : l.id };
    setDrop((d) => (d && d.week === next.week && d.beforeId === next.beforeId ? d : next));
  };
  const overWeek = (e: React.DragEvent, week: number) => {
    if (!dragId) return;
    e.preventDefault();
    setDrop((d) => (d && d.week === week && d.beforeId === null ? d : { week, beforeId: null }));
  };

  const live = liveCohorts(cohorts);
  const total = lectures.length;

  return (
    <section aria-label="Lectures" className="flex min-w-0 flex-col gap-3">
      {total > 0 ? (
        <ListFinder
          {...find.bar}
          label="Find a lecture"
          noun={NOUN}
          total={inCohort.length}
          narrowed={find.narrowed || Boolean(cohort)}
          onClear={() => {
            find.clear();
            pickCohort("");
          }}
          sticky
          end={
            <>
              {cohorts.length ? (
                <select aria-label="Show lectures for" value={cohort} onChange={(e) => pickCohort(e.target.value)} className={cn(control, "max-w-[7.5rem] sm:max-w-none")}>
                  <option value="">All batches</option>
                  {cohorts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.status === "ended" ? `${c.name} (ended)` : c.name}
                    </option>
                  ))}
                  {unshared || cohort === "none" ? <option value="none">Not shared ({unshared})</option> : null}
                </select>
              ) : null}
              {canWrite ? (
                <button type="button" className={adding ? btn.quiet : btn.primary} aria-expanded={adding} aria-label={adding ? "Close the new lecture form" : "Add lecture"} onClick={() => setAdding((a) => !a)}>
                  {adding ? (
                    "Close"
                  ) : (
                    <>
                      <Plus aria-hidden /> <span className="hidden sm:inline">Add lecture</span>
                    </>
                  )}
                </button>
              ) : null}
            </>
          }
        />
      ) : null}

      {canWrite && adding ? (
        <div className="min-w-0 rounded-[var(--ds-radius)] bg-[var(--ds-tint)] p-4 md:p-6">
          <h2 className="type-h3">New lecture{cohortName && cohort !== "none" ? ` for ${cohortName}` : ""}</h2>
          <div className="mt-4 min-w-0 max-w-3xl">
            <LessonForm
              courseId={courseId}
              nextOrderIndex={slots.length ? Math.max(...slots.map((s) => s.order)) + 1 : 1}
              defaultWeek={lastWeek}
              cohorts={live.map((c) => ({ id: c.id, name: c.name }))}
              initialCohort={defaultRecordingChoice(cohorts, cohort && cohort !== "none" ? cohort : null)}
              taskDefault={taskDefault}
            />
          </div>
        </div>
      ) : null}

      {orderError ? (
        <p role="alert" className="rounded-md bg-status-alert-bg px-3 py-2.5 type-small text-status-alert-fg">
          The new order was not saved. {orderError}
        </p>
      ) : null}
      <p aria-live="polite" className="sr-only">
        {said}
      </p>

      {total === 0 ? (
        canWrite ? null : (
          <Empty>No lectures yet.</Empty>
        )
      ) : rows.length === 0 ? (
        <Empty>
          {find.query.trim() || find.chip !== "all" ? "No lecture matches." : cohort === "none" ? "Every lecture is shared with at least one batch." : `No lectures for ${cohortName ?? "this batch"} yet.`}{" "}
          <button
            type="button"
            onClick={() => {
              find.clear();
              pickCohort("");
            }}
            className="font-semibold text-link underline-offset-4 outline-none hover:underline focus-visible:underline"
          >
            Show all lectures
          </button>
        </Empty>
      ) : (
        <div className="flex min-w-0 flex-col gap-[var(--ds-5)]" onDragEnd={endDrag}>
          {weeks.map(([week, list]) => (
            <section key={week} aria-label={`Week ${week}`} className="flex min-w-0 flex-col" onDragOver={(e) => overWeek(e, week)} onDrop={onDrop}>
              <h3 className="flex items-baseline gap-2 border-b border-[var(--ds-card-line)] pb-2">
                <span className="type-h3">Week {week}</span>
                <span className="type-small text-muted-foreground type-num">
                  {list.length} {list.length === 1 ? "lecture" : "lectures"}
                </span>
              </h3>
              <ul className="flex min-w-0 flex-col">
                {list.map((l, i) => (
                  <LectureRow
                    key={l.id}
                    l={l}
                    courseId={courseId}
                    cohorts={cohorts}
                    canWrite={canWrite}
                    open={open === l.id}
                    mounted={opened.has(l.id)}
                    onToggle={() => toggle(l.id)}
                    onMoveTo={() => setMoving(l)}
                    onDelete={() => setDeleting(l)}
                    onStep={(dir) => apply(stepLecture(slots, l.id, dir), l.id, l.title)}
                    dragging={dragId === l.id}
                    dropBefore={Boolean(dragId) && drop?.week === week && drop.beforeId === l.id && dragId !== l.id}
                    onDragStart={() => setDragId(l.id)}
                    onDragOver={(e) => overRow(e, l, list, i)}
                  />
                ))}
                {dragId && drop?.week === week && drop.beforeId === null ? <li aria-hidden className="h-0.5 rounded-full bg-link" /> : null}
              </ul>
            </section>
          ))}
          {dragId ? (
            <div
              onDragOver={(e) => overWeek(e, lastWeek + 1)}
              onDrop={onDrop}
              className={cn("rounded-[var(--ds-radius)] border border-dashed px-4 py-5 text-center type-small", drop?.week === lastWeek + 1 ? "border-link bg-[color-mix(in_oklab,var(--link)_9%,transparent)] font-semibold text-foreground" : "border-[var(--ds-card-line)] text-muted-foreground")}
            >
              Drop here to start week {lastWeek + 1}
            </div>
          ) : null}
        </div>
      )}

      {moving ? (
        <MoveToDialog
          lecture={{ id: moving.id, title: moving.title }}
          slots={slots}
          onClose={() => setMoving(null)}
          onMove={(week, place) => {
            apply(moveToPlace(slots, moving.id, week, place), moving.id, moving.title);
            setMoving(null);
          }}
        />
      ) : null}
      {deleting ? <DeleteLessonDialog lessonId={deleting.id} courseId={courseId} title={deleting.title} onClose={() => setDeleting(null)} /> : null}
    </section>
  );
}

function LectureRow({
  l,
  courseId,
  cohorts,
  canWrite,
  open,
  mounted,
  onToggle,
  onMoveTo,
  onDelete,
  onStep,
  dragging,
  dropBefore,
  onDragStart,
  onDragOver,
}: {
  l: EditorLecture;
  courseId: string;
  cohorts: CourseCohortLite[];
  canWrite: boolean;
  open: boolean;
  mounted: boolean;
  onToggle: () => void;
  onMoveTo: () => void;
  onDelete: () => void;
  onStep: (dir: "up" | "down") => void;
  dragging: boolean;
  dropBefore: boolean;
  onDragStart: () => void;
  onDragOver: (e: React.DragEvent) => void;
}) {
  const row = React.useRef<HTMLLIElement>(null);
  const video = VIDEO[l.video];
  const watch = `/courses/${courseId}/lessons/${l.id}`;
  const number = String(l.order).padStart(2, "0");
  return (
    <li ref={row} data-lecture={l.id} onDragOver={onDragOver} className={cn("relative min-w-0 border-b border-[var(--ds-hairline)]", dragging && "opacity-40")}>
      {dropBefore ? <span aria-hidden className="absolute inset-x-0 -top-px h-0.5 rounded-full bg-link" /> : null}
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-2 py-3 lg:grid-cols-[auto_minmax(0,1fr)_auto_auto] lg:items-center">
        {canWrite ? (
          <button
            type="button"
            draggable
            onDragStart={(e) => {
              e.dataTransfer.effectAllowed = "move";
              e.dataTransfer.setData("text/plain", l.id);
              if (row.current) e.dataTransfer.setDragImage(row.current, 16, 16);
              onDragStart();
            }}
            onKeyDown={(e) => {
              if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
              e.preventDefault();
              onStep(e.key === "ArrowUp" ? "up" : "down");
            }}
            aria-label={`Move ${l.title}. Lecture ${l.order}, week ${l.week}. Drag, or press the up and down arrow keys.`}
            title="Drag to move. Arrow keys work too."
            className="hidden size-9 cursor-grab place-items-center rounded-md text-muted-foreground outline-none hover:bg-[var(--ds-tint)] hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing lg:grid pointer-coarse:hidden"
          >
            <GripVertical aria-hidden className="size-4" />
          </button>
        ) : (
          <span aria-hidden className="hidden lg:block" />
        )}

        <div className="min-w-0">
          <p className="type-body font-semibold [overflow-wrap:anywhere]">
            <span className="mr-2 font-normal text-muted-foreground type-num">{number}</span>
            {l.title}
          </p>
          <div className="mt-1 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
            {video && !l.prep ? <Status tone={video.tone}>{video.label}</Status> : null}
            {l.opensAt && l.status !== "unlocked" ? <Status tone="info">{l.opensWhenReady ? "Opens when it is ready" : `Opens ${formatDueIST(l.opensAt)}`}</Status> : null}
            {cohorts.length ? (
              <span className="inline-flex flex-wrap items-center gap-1.5">
                <LessonCohortChips sharedWith={l.sharedWith} cohorts={cohorts} />
                {canWrite ? <LessonCohortEditor lessonId={l.id} lessonTitle={l.title} sharedWith={l.sharedWith} cohorts={cohorts} /> : null}
              </span>
            ) : null}
            {l.task ? (
              canWrite ? (
                <AssignmentToggle lessonId={l.id} courseId={courseId} published={l.task.published} kindLabel={l.task.kindLabel} />
              ) : (
                <Status tone={l.task.published ? "ok" : "quiet"}>{`${l.task.published ? "Task live" : "Task hidden"}: ${l.task.kindLabel}`}</Status>
              )
            ) : l.needsTask ? (
              <Status tone="warn">Task to set up</Status>
            ) : null}
            {l.counts ? <TaskCountsLink counts={l.counts} className="inline-flex min-h-11 items-center lg:pointer-fine:min-h-0" /> : null}
          </div>
        </div>

        {/* Phones: the menu sits beside the title; the status and Edit go under it. */}
        <div className="row-start-1 col-start-2 flex items-center gap-1 lg:col-start-4 lg:row-start-auto">
          {canWrite ? (
            <button type="button" className={cn(btn.quiet, "hidden lg:inline-flex")} aria-expanded={open} onClick={onToggle}>
              {open ? "Close" : "Edit"}
            </button>
          ) : l.video !== "none" ? (
            <Link href={watch} className={btn.quiet}>
              Watch
            </Link>
          ) : null}
          {canWrite ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button type="button" aria-label={`More for ${l.title}`} className={cn(btn.ghost, "px-0")}>
                  <MoreHorizontal aria-hidden />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-44">
                {l.video !== "none" ? (
                  <DropdownMenuItem asChild>
                    <Link href={watch}>Watch as a student</Link>
                  </DropdownMenuItem>
                ) : null}
                <DropdownMenuItem onSelect={onMoveTo}>Move to…</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={onDelete} className="text-status-alert-fg focus:text-status-alert-fg">
                  Delete lecture
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}
        </div>

        {canWrite ? (
          <div className="col-span-2 flex min-w-0 flex-wrap items-center gap-2 lg:col-span-1 lg:col-start-3 lg:row-start-1">
            <LessonStatusToggle lessonId={l.id} courseId={courseId} status={l.status} />
            <button type="button" className={cn(btn.quiet, "lg:hidden")} aria-expanded={open} onClick={onToggle}>
              {open ? "Close" : "Edit"}
            </button>
          </div>
        ) : (
          <div className="col-span-2 lg:col-span-1 lg:col-start-3 lg:row-start-1">
            <Status tone={l.status === "unlocked" ? "ok" : l.status === "live" ? "warn" : "quiet"}>{l.status === "unlocked" ? "Open" : l.status === "live" ? "Coming soon" : "Hidden"}</Status>
          </div>
        )}
      </div>

      {l.prep ? <PrepLine lessonId={l.id} courseId={courseId} prep={l.prep} open={l.status === "unlocked"} canWrite={canWrite} /> : null}

      {canWrite && mounted ? (
        <div hidden={!open} className="mb-3 min-w-0 rounded-[var(--ds-radius)] bg-[var(--ds-tint)] p-4 md:p-6">
          <LectureEditor lessonId={l.id} courseId={courseId} initial={{ title: l.title, description: l.description, week: l.week }} hasVideo={l.video !== "none"} opensAt={l.opensWhenReady ? null : l.opensAt} onClose={onToggle} />
        </div>
      ) : null}
    </li>
  );
}
