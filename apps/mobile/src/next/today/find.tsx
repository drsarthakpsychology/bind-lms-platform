import * as React from "react";
import { Keyboard, View } from "react-native";

import { useCohorts, usePeople, useStudents } from "@/admin/api";
import type { AdminStudentRow } from "@/admin/contract";
import { fold, matchesPerson } from "@/admin/find";
import { openLink } from "@/lib/open";
import { recentList } from "@/lib/recent";
import { useTodayNow } from "@/next/api/today";
import { Avatar, Badge, Empty, ErrorBox, open, Round, Row, Screen, Search, Skeleton, T } from "@/next/kit";
import { useOffline } from "@/api/online";
import { Grouped } from "./groups";
import { FIND_PLACES, findPlaces, type Place } from "./places";
import { lineHref } from "./waiting";
import { brief, KIND, nameOf } from "./words";

/** The last things he opened from here, as "student:<id>" or "place:<id>". */
const opened = recentList("find-admin", 5);
const MOST = 20;
type Hit = { group: string; key: string; node: React.ReactElement };

/** Reach any student, feature or setting. Typing starts at once. */
export function Find() {
  const [text, setText] = React.useState("");
  const query = React.useDeferredValue(text.trim());
  const [all, setAll] = React.useState(false);
  const [allWaits, setAllWaits] = React.useState(false);
  const students = useStudents();
  const people = usePeople("all");
  const batches = useCohorts();
  const today = useTodayNow().data;
  const recent = opened.use();
  const offline = useOffline();
  const list = React.useMemo(() => students.data?.items ?? [], [students.data]);

  const hits = React.useMemo((): Hit[] => {
    const student = (s: AdminStudentRow, group: string): Hit => ({ group, key: `s:${s.id}`, node: <StudentRow s={s} /> });
    const place = (p: Place, group: string): Hit => ({ group, key: `p:${p.id}`, node: <PlaceRow p={p} /> });
    if (!query) {
      const last = recent.flatMap((r) => {
        const s = r.startsWith("student:") ? list.find((x) => x.id === r.slice(8)) : undefined;
        const p = r.startsWith("place:") ? FIND_PLACES.find((x) => x.id === r.slice(6)) : undefined;
        return s ? [student(s, "Opened last")] : p ? [place(p, "Opened last")] : [];
      });
      return [...last, ...FIND_PLACES.filter((p) => p.kind === "do").slice(0, 6).map((p) => place(p, "Do"))];
    }
    const byWord = list.filter((s) => matchesPerson({ name: s.name, roll: s.rollNumber, email: s.email, phone: s.mobileNumber }, query));
    const waits = (today?.cards ?? []).filter((c) => c.who && matchesPerson({ name: c.who.name, roll: c.who.roll }, query));
    const emails = new Set(list.map((s) => s.email.toLowerCase()));
    const others = (people.data?.items ?? []).filter((p) => !emails.has(p.email.toLowerCase()) && matchesPerson({ name: p.name, email: p.email, phone: p.phone }, query)).slice(0, 5);
    const groups = (batches.data?.items ?? []).filter((b) => fold(query).split(" ").every((w) => fold(b.name).split(" ").some((t) => t.startsWith(w)))).slice(0, 6);
    const places = findPlaces(query);
    // Nothing at all: then also inside a name, as the search on Students does.
    const part = fold(query);
    const mine = byWord.length || waits.length || others.length || groups.length || places.length || part.length < 3 ? byWord : list.filter((s) => fold(s.name).includes(part));
    return [
      ...waits.slice(0, allWaits ? waits.length : 3).map((c): Hit => {
        const b = today ? brief(c, today) : null;
        return { group: "Waits for you", key: `w:${c.key}`, node: <Row icon={KIND[c.kind].icon} title={nameOf(c)} sub={b && b.title === nameOf(c) ? b.sub : b?.title} to={lineHref(c)} /> };
      }),
      ...(waits.length > 3 && !allWaits ? [{ group: "Waits for you", key: "more-waits", node: <Row icon="down" title={`Show ${waits.length - 3} more`} onPress={() => setAllWaits(true)} testID="find-more-waits" /> }] : []),
      ...mine.slice(0, all ? mine.length : MOST).map((s) => student(s, "Students")),
      ...(mine.length > MOST && !all ? [{ group: "Students", key: "more", node: <Row icon="down" title={`Show ${mine.length - MOST} more`} onPress={() => setAll(true)} testID="find-more" /> }] : []),
      ...places.slice(0, 8).map((p) => place(p, "Do and open")),
      ...groups.map((b): Hit => ({ group: "Batches", key: `b:${b.id}`, node: <Row icon="people" title={b.name} sub={b.members === 1 ? "1 student" : `${b.members} students`} to={`/admin/batch/${encodeURIComponent(b.id)}`} /> })),
      ...others.map((p): Hit => ({ group: "Asked about VIBHA", key: `e:${p.key}`, node: <Row icon="star" title={p.name} sub={p.phone ?? p.email} to={`/admin/enquiry/${encodeURIComponent(p.key)}`} /> })),
    ];
  }, [query, list, recent, today, people.data, batches.data, all, allWaits]);

  const missing = students.data === undefined;
  return (
    <Screen title="Search" back="/admin/home" still testID="find-page">
      <Search
        value={text}
        onChange={(t) => {
          setText(t);
          setAll(false);
          setAllWaits(false);
        }}
        hint="A name, a page, a setting"
        auto
      />
      {offline ? <T v="small">No internet. You search what is saved on this phone.</T> : null}
      {missing && students.isError ? <ErrorBox what="the students" error={students.error} onRetry={() => students.refetch()} /> : null}
      {missing && !students.isError && query ? <Skeleton kind="rows" n={3} /> : null}
      {hits.length ? (
        <Grouped data={hits} keyOf={(h) => h.key} group={(h) => h.group} row={(h) => h.node} />
      ) : missing ? null : (
        <Empty title={`Nothing called “${query}”`} pose="think">
          Try a part of the name, a phone number, or the roll number.
        </Empty>
      )}
    </Screen>
  );
}

function StudentRow({ s }: { s: AdminStudentRow }) {
  const batch = s.cohorts.map((b) => b.name).join(", ");
  const state = s.status === "ended" ? "Ended" : s.blocked || s.status === "paused" ? "Paused" : s.presence === "never" ? "Not in yet" : null;
  const phone = s.mobileNumber?.replace(/[^+\d]/g, "");
  return (
    <Row
      lead={<Avatar name={s.name} size={44} />}
      title={s.name}
      sub={[batch, s.rollNumber].filter(Boolean).join(", ")}
      more={state ? <Badge tone={state === "Not in yet" ? "careful" : "plain"}>{state}</Badge> : undefined}
      onPress={() => {
        Keyboard.dismiss();
        opened.add(`student:${s.id}`);
      }}
      to={`/admin/student/${encodeURIComponent(s.id)}`}
      testID={`student-${s.id}`}
      end={
        <View style={{ flexDirection: "row" }}>
          {phone ? <Round icon="phone" label={`Call ${s.name}`} onPress={() => void openLink(`tel:${phone}`)} /> : null}
          <Round icon="message" label={`Message ${s.name}`} onPress={() => open(`/admin/message/new?to=${encodeURIComponent(s.id)}`)} />
        </View>
      }
    />
  );
}

function PlaceRow({ p }: { p: Place }) {
  return (
    <Row
      icon={p.icon}
      title={p.title}
      sub={p.sub}
      onPress={() => {
        Keyboard.dismiss();
        opened.add(`place:${p.id}`);
      }}
      to={p.to}
    />
  );
}
