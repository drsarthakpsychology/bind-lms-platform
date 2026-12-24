/**
 * Put a student on any open OPD day by hand (owner, 23 Dec 2026), also a day with nobody: tap a
 * day, Morning or Evening, Add student, pick one or more, done. Every "Add OPD day" in the app
 * opens this screen. The rules are ../place.ts (the same file as the website); the server checks
 * them again when it saves.
 */
import { useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { ScrollView, View } from "react-native";

import type * as W from "@/api/contract";
import { ApiFailure, messageOf } from "@/api/errors";
import { go } from "@/api/prefetch";
import { useRefreshAdmin } from "@/admin/api";
import { Notice, OptionRow, Quiet, SearchBox, SelectRow, SmallButton, Tag } from "@/admin/kit";
import { guarded, useAdminRole } from "@/admin/role";
import { Footer, ListRow, Screen, SlotRows } from "@/admin/ui";
import { Button, FilterRow, Sheet, T, filterGroup, screenList, toast } from "@/ds";
import { haptic } from "@/lib/haptics";
import { Press } from "@/motion";
import { space, useTheme } from "@/theme";
import { useCohortId } from "../api";
import { BATCH_NAME, dateLabel } from "../logic";
import { dayStop, freeSeats, insteadOf, nameOfPerson, nextDayOf, pickList, placeStop, placeWarnings, sessionAt, visitsSoFar } from "../place";
import { adminRoundCalls, usePlaceBoard, useRoundAdmin } from "../rounds";
import { ClinicLoaded, ClinicSectionsSkeleton, Pills } from "./kit";
import { publishedRound } from "./round";
import { SeatCalendar } from "./seat-calendar";

const BATCHES = ["morning", "evening"] as const;
const first = (p: { name: string | null }) => nameOfPerson(p).split(" ")[0]!;
const list = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : (names[0] ?? ""));

/** The time of day that opens for a date: what the student asked for, else the one with fewer students. */
export function openingBatch(b: W.ClinicPlaceBoard, date: string, p: W.ClinicPlacePerson | null): W.ClinicBatch {
  const here = BATCHES.filter((x) => sessionAt(b, date, x));
  if (p?.timePref && p.timePref !== "either" && here.includes(p.timePref)) return p.timePref;
  return [...here].sort((x, y) => sessionAt(b, date, x)!.people.length - sessionAt(b, date, y)!.people.length)[0] ?? "morning";
}

type Opened = { student: string | null; startDate: string | null; startBatch: W.ClinicBatch | null };

function Body({ b, student, startDate, startBatch }: { b: W.ClinicPlaceBoard } & Opened) {
  const qc = useQueryClient();
  const { role, canWrite } = useAdminRole();
  const lone = b.people.find((p) => p.userId === student) ?? null;
  const days = [...new Set(b.sessions.map((s) => s.date))];
  const [date, setDate] = React.useState(() => (startDate && days.includes(startDate) ? startDate : (days.find((d) => !lone || !dayStop(lone, d)) ?? days[0] ?? null)));
  const [batch, setBatch] = React.useState<W.ClinicBatch>(() => (startBatch && date === startDate && sessionAt(b, date!, startBatch) ? startBatch : date ? openingBatch(b, date, lone) : "morning"));
  const [picked, setPicked] = React.useState<string[]>(lone && canWrite ? [lone.userId] : []);
  const [picking, setPicking] = React.useState(false);
  const [chosen, setChosen] = React.useState<Record<string, string>>({});
  const [changing, setChanging] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [q, setQ] = React.useState("");
  const [time, setTime] = React.useState<"any" | W.ClinicBatch>("any");
  const [cases, setCases] = React.useState<"any" | "behind">("any");
  const [week, setWeek] = React.useState<"any" | "free">("any");
  if (!date) return <Quiet>No OPD days are open in the published schedule.</Quiet>;

  const send = async (body: W.ClinicPlaceBody): Promise<W.ClinicPlaceResult | null> => {
    try {
      const r = await adminRoundCalls.place(b.roundId, body);
      haptic.success();
      return r;
    } catch (e) {
      haptic.warn();
      toast.show(messageOf(e));
      return null;
    } finally {
      void qc.invalidateQueries({ queryKey: ["admin"] });
    }
  };
  const save = (body: W.ClinicPlaceBody) =>
    guarded(role, "clinic", async () => {
      setBusy(true);
      const r = await send(body);
      setBusy(false);
      if (!r) return;
      setPicked([]);
      setChosen({});
      setPicking(false);
      toast.show(r.told, {
        ms: 12_000,
        action: r.undo.length
          ? {
              label: "Undo",
              onPress: () =>
                void (async () => {
                  for (const u of r.undo) if (!(await send(u))) return;
                  toast.show("Undone.");
                })(),
            }
          : undefined,
      });
    });

  const s = sessionAt(b, date, batch);
  const free = freeSeats(s);
  const here = BATCHES.filter((x) => sessionAt(b, date, x));
  const one = picked.length === 1 ? (b.people.find((p) => p.userId === picked[0]) ?? null) : null;
  const toggle = (u: string) => {
    haptic.select();
    setPicked((p) => (p.includes(u) ? p.filter((x) => x !== u) : [...p, u]));
  };
  const names = new Map(b.people.map((p) => [p.userId, nameOfPerson(p)]));
  const open = canWrite && picking && free > 0;
  const rows = open ? pickList(b, date, q, { time, behind: cases === "behind", free: week === "free" }) : [];
  const facts = (p: W.ClinicPlacePerson) => {
    const n = visitsSoFar(p, b.from);
    const next = nextDayOf(p, b.from);
    return [`${n} ${n === 1 ? "visit" : "visits"} so far`, next ? `next ${dateLabel(next)}` : "no day planned", p.partners.length ? `travels with ${list(p.partners.map((m) => names.get(m) ?? "a student"))}` : "", p.timePref === "morning" || p.timePref === "evening" ? `asked for ${p.timePref}` : "", p.behind ? "cases behind" : "", p.onList ? "" : "not on the OPD list"].filter(Boolean).join(" · ");
  };

  const people = picked.map((u) => b.people.find((p) => p.userId === u)).filter((p): p is W.ClinicPlacePerson => !!p);
  const stop = placeStop(b, picked, date, batch);
  const warnings = stop ? [] : placeWarnings(b, picked, date, batch);
  const instead = insteadOf(b, picked, chosen);
  const change = people.find((p) => p.userId === changing) ?? null;

  return (
    <View style={{ gap: space[5] }}>
      <SeatCalendar
        sessions={b.sessions.map((x) => ({ date: x.date, batch: x.batch, count: x.people.length }))}
        date={date}
        today={b.from}
        onPick={(d) => {
          setDate(d);
          setBatch(openingBatch(b, d, one));
        }}
        dim={one ? (d) => dayStop(one, d) : undefined}
      />
      <View style={{ gap: space[3] }} testID="opd-day-open">
        <T v="h3" accessibilityRole="header">{`${date === b.from ? "Today, " : ""}${dateLabel(date, true)}`}</T>
        {here.length > 1 ? (
          <Pills label="Time of day" value={batch} onChange={setBatch} options={here.map((x) => ({ id: x, name: `${BATCH_NAME[x]} · ${sessionAt(b, date, x)!.people.length}` }))} testID="opd-day-batch" />
        ) : (
          <T v="bodyStrong">{`Only the ${batch} is open.`}</T>
        )}
        {s?.people.length ? (
          s.people.map((p) => (
            <View key={p.userId} style={{ flexDirection: "row", alignItems: "center", gap: space[2], minHeight: 48 }} testID={`opd-day-who-${p.userId}`}>
              <T v="bodyStrong" style={{ flexShrink: 1 }}>
                {nameOfPerson(p)}
              </T>
              {p.off ? <Tag>Extra visit</Tag> : null}
              <View style={{ flex: 1 }} />
              {p.off && canWrite ? <SmallButton label="Take off" busy={busy} onPress={() => save({ action: "off", userIds: [p.userId], date })} testID={`opd-day-off-${p.userId}`} /> : null}
            </View>
          ))
        ) : (
          <T testID="opd-day-nobody">Nobody comes yet.</T>
        )}
        {canWrite && !picking && free > 0 ? <Button kind={picked.length ? "quiet" : "primary"} label={picked.length ? "Add another student" : "Add student"} onPress={() => setPicking(true)} testID="opd-day-add" /> : null}
        {!free ? (
          <T v="small" tone="muted">
            This session is full.
          </T>
        ) : null}
      </View>
      {open ? (
        <FilterRow
          testID="opd-day-filter"
          groups={[
            filterGroup({ label: "Asked for", value: time, onChange: setTime, options: [{ id: "any", name: "Any time" }, { id: "morning", name: "Morning" }, { id: "evening", name: "Evening" }] }),
            filterGroup({ label: "Cases", value: cases, onChange: setCases, options: [{ id: "any", name: "All" }, { id: "behind", name: "Cases behind" }] }),
            filterGroup({ label: "That week", value: week, onChange: setWeek, options: [{ id: "any", name: "All" }, { id: "free", name: "No OPD day that week" }] }),
          ]}
        >
          <SearchBox value={q} onChange={setQ} placeholder="Find a student" label="Find a student by name or roll number" testID="opd-day-search" />
        </FilterRow>
      ) : null}
      {open && !rows.length ? <Quiet>No student matches. Clear the search or the filter.</Quiet> : null}
      <SlotRows
        list={
          rows.length
            ? screenList<W.ClinicPlacePerson>({
                data: rows,
                keyOf: (p) => p.userId,
                render: (p, i) => {
                  const why = dayStop(p, date);
                  const text = (
                    <View style={{ paddingVertical: space[2], opacity: why ? 0.6 : 1 }}>
                      <T v="bodyStrong">{nameOfPerson(p)}</T>
                      <T v="small" tone="muted" num>
                        {why ?? facts(p)}
                      </T>
                    </View>
                  );
                  return (
                    <ListRow index={i}>
                      {why ? (
                        <View testID={`opd-day-no-${p.userId}`} style={{ paddingLeft: 48 }}>
                          {text}
                        </View>
                      ) : (
                        <SelectRow on={picked.includes(p.userId)} onToggle={() => toggle(p.userId)} label={`${nameOfPerson(p)}. ${facts(p)}`} testID={`opd-day-pick-${p.userId}`}>
                          <Press accessible={false} onPress={() => toggle(p.userId)} scale={0.99} testID={`opd-day-row-${p.userId}`}>
                            {text}
                          </Press>
                        </SelectRow>
                      )}
                    </ListRow>
                  );
                },
              })
            : null
        }
      />
      <Footer>
        {canWrite && people.length ? (
          <View style={{ gap: space[2] }} testID="opd-day-summary">
            <ScrollView style={{ maxHeight: 260 }} contentContainerStyle={{ gap: space[2] }} keyboardShouldPersistTaps="handled">
              {people.map((p) => (
                <View key={p.userId} style={{ flexDirection: "row", alignItems: "center", gap: space[2] }}>
                  <T v="small" style={{ flex: 1 }} testID={`opd-day-what-${p.userId}`}>
                    {`${nameOfPerson(p)}, ${instead[p.userId] ? `instead of ${dateLabel(instead[p.userId]!)}` : "an extra visit"}`}
                  </T>
                  {p.movable.length ? <SmallButton label="Change" onPress={() => setChanging(p.userId)} testID={`opd-day-change-${p.userId}`} /> : null}
                  <SmallButton label="Remove" onPress={() => toggle(p.userId)} testID={`opd-day-remove-${p.userId}`} />
                </View>
              ))}
              {stop ? (
                <Notice tone="alert" testID="opd-day-stop">
                  <T v="small">{stop}</T>
                </Notice>
              ) : null}
              {warnings.map((w) => {
                const mate = w.add ? b.people.find((p) => p.userId === w.add) : null;
                return (
                  <Notice key={`${w.code}|${w.userId}|${w.text}`} tone="warn" testID={`opd-day-warn-${w.code}`}>
                    <View style={{ gap: space[2], alignItems: "flex-start" }}>
                      <T v="small">{w.text}</T>
                      {mate ? <SmallButton label={`Add ${first(mate)} too`} onPress={() => toggle(mate.userId)} testID={`opd-day-mate-${mate.userId}`} /> : null}
                    </View>
                  </Notice>
                );
              })}
            </ScrollView>
            <Button
              label={`Put ${people.length > 2 ? `${people.length} students` : list(people.map(first))} on ${dateLabel(date)}, ${batch}${warnings.length ? " anyway" : ""}`}
              disabled={!!stop}
              busy={busy}
              needsServer
              onPress={() => save({ action: "add", userIds: picked, date, batch, ...(Object.keys(instead).length ? { instead } : {}), ...(warnings.length ? { ok: [...new Set(warnings.map((w) => w.code))] } : {}) })}
              testID="opd-day-go"
            />
          </View>
        ) : null}
      </Footer>
      <Sheet open={!!change} onClose={() => setChanging(null)} title={change ? nameOfPerson(change) : ""} testID="opd-day-change-sheet">
        {change ? (
          <View>
            {["extra", ...change.movable].map((d) => (
              <OptionRow
                key={d}
                label={d === "extra" ? "An extra visit" : `Instead of ${dateLabel(d)}`}
                on={(instead[change.userId] ?? "extra") === d}
                onPress={() => {
                  setChosen((x) => ({ ...x, [change.userId]: d }));
                  setChanging(null);
                }}
                testID={`opd-day-visit-${d}`}
              />
            ))}
          </View>
        ) : null}
      </Sheet>
    </View>
  );
}

function Loaded({ id, ...opened }: { id: string } & Opened) {
  const c = useTheme();
  const q = usePlaceBoard(id);
  // Automatic planning is on, or a newer schedule took over: the server says it in plain words.
  const e = q.error;
  if (q.data === undefined && e instanceof ApiFailure && (e.code === "conflict" || e.code === "not_found"))
    return (
      <Notice testID="opd-day-off">
        <T v="small" style={{ color: c.ink }}>
          {e.code === "not_found" ? "This part starts working once the website is updated." : messageOf(e)}
        </T>
      </Notice>
    );
  return (
    <ClinicLoaded admin q={q} what="the OPD days" skeleton={<ClinicSectionsSkeleton sections={2} rows={4} />}>
      {(b) => <Body b={b} {...opened} />}
    </ClinicLoaded>
  );
}

export function AdminOpdDayScreen() {
  const p = useLocalSearchParams<{ student?: string; date?: string; batch?: string }>();
  const student = typeof p.student === "string" ? p.student : null;
  const startDate = typeof p.date === "string" ? p.date : null;
  const startBatch = p.batch === "morning" || p.batch === "evening" ? p.batch : null;
  const cohort = useCohortId();
  const q = useRoundAdmin();
  const { refresh, refreshing } = useRefreshAdmin();
  return (
    <Screen listSlot testID="admin-opd-day" title="Put a student on an OPD day" onRefresh={refresh} refreshing={refreshing}>
      <ClinicLoaded admin q={q} what="the OPD days" skeleton={<ClinicSectionsSkeleton sections={2} rows={4} />}>
        {(v) => {
          const id = v.ready ? publishedRound(v)?.id : null;
          return id ? (
            <Loaded key={`${cohort}|${id}|${student}|${startDate}|${startBatch}`} id={id} student={student} startDate={startDate} startBatch={startBatch} />
          ) : (
            <View style={{ gap: space[3] }}>
              <Quiet>No schedule is published yet.</Quiet>
              <Button kind="quiet" label="Make the schedule" onPress={() => go("/admin/clinic/schedule?tab=make")} testID="opd-day-make" />
            </View>
          );
        }}
      </ClinicLoaded>
    </Screen>
  );
}
