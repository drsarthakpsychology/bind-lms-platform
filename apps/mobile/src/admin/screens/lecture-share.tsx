/**
 * Which lectures a cohort or one person has, in the admin app. The same
 * lists and the same saves as the website's cohort and access pages
 * (src/app/api/app/v1/admin/{cohorts,students}/[id]/lectures).
 *
 * No Apply step: a tick or a Take away saves at once. While it saves the
 * line says "Saving..."; then it says "Saved" with the count read back from
 * the server, and offers Undo. A failed save puts the tick back and says why.
 * Toggles do not animate (used many times a day; the tick itself is the feedback).
 */
import { useQueryClient } from "@tanstack/react-query";
import * as React from "react";
import { View } from "react-native";

import type {
  AdminCohortLectures,
  AdminHeldLecture,
  AdminLectureItem,
  AdminLectureState,
  AdminPersonLectures,
} from "@/api/contract";
import { Button, Row, RowList, RowsSkeleton, Sheet, T } from "@/ds";
import { space } from "@/theme";
import {
  cohortLecturesKey,
  lectureCalls,
  personLecturesKey,
  useCohortLectures,
  usePersonLectures,
} from "../live";
import { Loaded, Notice, Quiet, SmallButton } from "../kit";
import { ControlSwitch, Group, Locked, Panel } from "../ui";
import { useAdminRole } from "../role";

const STATE_WORD: Record<AdminLectureState, string | null> = {
  open: null,
  locked: "Locked for now",
  hidden: "Hidden",
  empty: "No video yet",
  course_hidden: "Course not published",
};

const plural = (n: number) => `${n} ${n === 1 ? "lecture" : "lectures"}`;

/** "Psychology · Week 2 · Cohort 2, and given to them · Locked for now" */
export function heldMeta(h: AdminHeldLecture): string {
  const names = h.fromCohorts.map((c) => c.name);
  const cohorts =
    names.length > 1
      ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`
      : (names[0] ?? "");
  const from =
    cohorts && h.given
      ? `${cohorts}, and given to them`
      : cohorts || (h.given ? "Given to them" : "");
  return [h.courseTitle, h.week ? `Week ${h.week}` : null, from || null, STATE_WORD[h.state]]
    .filter(Boolean)
    .join(" · ");
}

function itemMeta(l: AdminLectureItem): string {
  return [l.courseTitle, l.week ? `Week ${l.week}` : null, STATE_WORD[l.state]]
    .filter(Boolean)
    .join(" · ");
}

type Said = { line: string; undo?: () => void } | null;

/** Saving..., Saved with the real count and Undo, or the reason it did not save. */
function SaveLine({
  busy,
  said,
  error,
  testID,
}: {
  busy: boolean;
  said: Said;
  error: string | null;
  testID: string;
}) {
  if (busy)
    return (
      <T v="caption" tone="muted" testID={`${testID}-saving`}>
        Saving...
      </T>
    );
  if (error)
    return (
      <Notice tone="alert" testID={`${testID}-error`}>
        {error}
      </Notice>
    );
  if (said)
    return (
      <Notice
        testID={`${testID}-saved`}
        action={
          said.undo ? (
            <Button kind="text" label="Undo" onPress={said.undo} testID={`${testID}-undo`} />
          ) : undefined
        }
      >
        {said.line}
      </Notice>
    );
  return null;
}

const whyNot = (e: unknown) =>
  `Not saved, it went back. ${e instanceof Error && e.message ? e.message : "Check your connection and try again."}`;

/* --------------------------------------------------------- one person */

/** Exactly which lectures this person has right now, where each comes from, and give / take away. */
export function StudentLectures({ id, name }: { id: string; name: string }) {
  const q = usePersonLectures(id);
  const qc = useQueryClient();
  const { canWrite } = useAdminRole();
  const first = name.split(" ")[0] || name;
  const [busy, setBusy] = React.useState(false);
  const busyRef = React.useRef(false);
  const [said, setSaid] = React.useState<Said>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [giving, setGiving] = React.useState(false);

  async function change(ids: string[], give: boolean, title: string, isUndo = false) {
    if (busyRef.current || !ids.length) return;
    busyRef.current = true;
    setBusy(true);
    setSaid(null);
    setError(null);
    const key = personLecturesKey(id);
    const before = qc.getQueryData<AdminPersonLectures>(key);
    // The list changes on the tap.
    if (before) {
      const want = new Set(ids);
      const moved = give
        ? before.others
            .filter((o) => want.has(o.id))
            .map((o): AdminHeldLecture => ({ ...o, fromCohorts: [], given: true }))
        : [];
      const held = give
        ? [...before.held, ...moved]
        : before.held
            .map((h) => (want.has(h.id) ? { ...h, given: false } : h))
            .filter((h) => h.given || h.fromCohorts.length);
      qc.setQueryData<AdminPersonLectures>(key, {
        ...before,
        held,
        others: give ? before.others.filter((o) => !want.has(o.id)) : before.others,
        openCount: held.filter((h) => h.state === "open").length,
      });
    }
    try {
      const after = await lectureCalls.giveToPerson(id, ids, give);
      qc.setQueryData(key, after);
      void qc.invalidateQueries({ queryKey: ["admin"] });
      const still =
        !give && after.held.some((h) => ids.includes(h.id))
          ? " It stays open through their cohort."
          : "";
      setSaid({
        line: `${isUndo ? "Undone" : give ? `Given: ${title}` : `Taken away: ${title}`}. Saved. ${first} now has ${plural(after.openCount)}.${still}`,
        undo: isUndo ? undefined : () => void change(ids, !give, title, true),
      });
    } catch (e) {
      if (before) qc.setQueryData(key, before);
      setError(whyNot(e));
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  return (
    <Group title="Lectures" testID="student-lectures">
      <Loaded q={q} what="their lectures" skeleton={<RowsSkeleton rows={3} />}>
        {(d) => (
          <View style={{ gap: space[3] }}>
            <T v="bodyStrong" testID="student-lectures-count">
              {d.openCount
                ? `${first} has ${plural(d.openCount)} right now.`
                : `${first} has no lectures right now.`}
            </T>
            {d.held.length ? (
              <Panel rows>
                {d.held.map((h) => (
                  <Row
                    key={h.id}
                    title={h.title}
                    meta={heldMeta(h)}
                    trailing={
                      canWrite && h.given ? (
                        <SmallButton
                          label="Take away"
                          danger
                          busy={busy}
                          onPress={() => change([h.id], false, h.title)}
                          testID={`take-${h.id}`}
                        />
                      ) : undefined
                    }
                    testID={`held-${h.id}`}
                  />
                ))}
              </Panel>
            ) : null}
            <SaveLine busy={busy} said={said} error={error} testID="student-lectures" />
            {canWrite && d.others.length ? (
              <Locked>
                <Button
                  kind="quiet"
                  label="Give a lecture their cohort doesn't have"
                  onPress={() => setGiving(true)}
                  testID="give-open"
                />
              </Locked>
            ) : null}
            <Sheet
              open={giving}
              onClose={() => setGiving(false)}
              title={`Give ${first} a lecture`}
              testID="give-sheet"
            >
              <View style={{ gap: space[3] }}>
                <T tone="muted">Saves when you tap it. You can take it away again any time.</T>
                <RowList>
                  {d.others.map((l) => (
                    <Row
                      key={l.id}
                      title={l.title}
                      meta={itemMeta(l)}
                      onPress={() => {
                        setGiving(false);
                        void change([l.id], true, l.title);
                      }}
                      testID={`give-${l.id}`}
                    />
                  ))}
                </RowList>
              </View>
            </Sheet>
          </View>
        )}
      </Loaded>
    </Group>
  );
}

/* ------------------------------------------------------------ a cohort */

function groups(items: AdminCohortLectures["items"]) {
  const out = new Map<string, { label: string; items: AdminCohortLectures["items"] }>();
  for (const l of items) {
    const key = `${l.courseId}|${l.week ?? 0}`;
    const g = out.get(key) ?? {
      label: `${l.courseTitle}${l.week ? ` · Week ${l.week}` : ""}`,
      items: [],
    };
    g.items.push(l);
    out.set(key, g);
  }
  return [...out.values()];
}

/** Every lecture, switched on when shared with this cohort. Each switch saves at once. */
export function CohortLectures({ id }: { id: string }) {
  const q = useCohortLectures(id);
  const qc = useQueryClient();
  const [busy, setBusy] = React.useState(false);
  const busyRef = React.useRef(false);
  const [said, setSaid] = React.useState<Said>(null);
  const [error, setError] = React.useState<string | null>(null);

  async function change(ids: string[], shared: boolean, what: string, isUndo = false) {
    const key = cohortLecturesKey(id);
    const before = qc.getQueryData<AdminCohortLectures>(key);
    // Only what actually changes, so Undo puts back exactly this.
    const real = before
      ? ids.filter((x) => before.items.find((i) => i.id === x)?.shared !== shared)
      : ids;
    if (busyRef.current || !real.length) return;
    busyRef.current = true;
    setBusy(true);
    setSaid(null);
    setError(null);
    if (before) {
      const want = new Set(real);
      const items = before.items.map((i) => (want.has(i.id) ? { ...i, shared } : i));
      qc.setQueryData<AdminCohortLectures>(key, {
        ...before,
        items,
        sharedCount: items.filter((i) => i.shared).length,
      });
    }
    try {
      const after = await lectureCalls.shareWithCohort(id, real, shared);
      qc.setQueryData(key, after);
      void qc.invalidateQueries({ queryKey: ["admin"] });
      setSaid({
        line: `${isUndo ? "Undone" : shared ? `Shared: ${what}` : `Stopped sharing: ${what}`}. Saved. ${after.cohortName} now has ${plural(after.sharedCount)}.`,
        undo: isUndo ? undefined : () => void change(real, !shared, what, true),
      });
    } catch (e) {
      if (before) qc.setQueryData(key, before);
      setError(whyNot(e));
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  return (
    <Loaded q={q} what="this cohort's lectures" skeleton={<RowsSkeleton rows={5} />}>
      {(d) => (
        <View style={{ gap: space[4] }} testID="cohort-lectures">
          <T v="bodyStrong" testID="cohort-lectures-count">
            {d.sharedCount} of {plural(d.items.length)} shared with {d.cohortName}.
          </T>
          {d.canWrite ? (
            <T v="caption" tone="muted">
              Every switch saves at once. There is nothing else to press.
            </T>
          ) : null}
          <SaveLine busy={busy} said={said} error={error} testID="cohort-lectures" />
          {d.items.length ? (
            groups(d.items).map((g) => {
              const allOn = g.items.every((i) => i.shared);
              return (
                <Group
                  key={g.label}
                  title={g.label}
                  action={
                    d.canWrite
                      ? {
                          label: allOn ? "Stop sharing all" : "Share all",
                          onPress: () =>
                            void change(
                              g.items.map((i) => i.id),
                              !allOn,
                              g.label,
                            ),
                          testID: `group-${g.items[0]!.id}`,
                        }
                      : undefined
                  }
                >
                  <Panel rows>
                    {g.items.map((l) => (
                      <ControlSwitch
                        key={l.id}
                        title={l.title}
                        meta={STATE_WORD[l.state] ?? undefined}
                        value={l.shared}
                        onChange={(on) => void change([l.id], on, l.title)}
                        testID={`share-${l.id}`}
                      />
                    ))}
                  </Panel>
                </Group>
              );
            })
          ) : (
            <Quiet>No lectures yet.</Quiet>
          )}
        </View>
      )}
    </Loaded>
  );
}

/* -------------------------------------------- mark batch ended / reopen */

/**
 * Mark a batch ended or reopen it, the website's "Mark batch ended" /
 * "Reopen batch". Students keep lectures, resources and certificates;
 * automatic reminders, emails and notices stop and OPD is view only. No
 * question first: it happens on the tap and offers Undo. Super Admin only
 * (the caller shows it only to them; the server checks too).
 */
export function CohortDone({
  id,
  name,
  completed,
}: {
  id: string;
  name: string;
  completed: boolean;
}) {
  const qc = useQueryClient();
  const [busy, setBusy] = React.useState(false);
  const [said, setSaid] = React.useState<Said>(null);
  const [error, setError] = React.useState<string | null>(null);
  const go = async (complete: boolean, isUndo = false) => {
    if (busy) return;
    setBusy(true);
    setSaid(null);
    setError(null);
    try {
      await lectureCalls.completeCohort(id, complete);
      await qc.invalidateQueries({ queryKey: ["admin"] });
      setSaid({
        line: isUndo
          ? "Undone."
          : complete
            ? `${name} has ended. Students keep their lectures and resources. Automatic reminders and emails stop.`
            : `${name} is running again.`,
        undo: isUndo ? undefined : () => void go(!complete, true),
      });
    } catch (e) {
      setError(
        `Not saved. ${e instanceof Error && e.message ? e.message : "Check your connection and try again."}`,
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <View style={{ gap: space[2] }} testID="cohort-done">
      <View style={{ flexDirection: "row" }}>
        <SmallButton
          label={completed ? "Reopen batch" : "Mark batch ended"}
          busy={busy}
          onPress={() => go(!completed)}
          testID={completed ? "cohort-reopen" : "cohort-complete"}
        />
      </View>
      <SaveLine busy={false} said={said} error={error} testID="cohort-done" />
    </View>
  );
}
