import { useQueries, useQuery } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { useNotes, useTerms } from "@/api/learn";
import { useOffline } from "@/api/online";
import { courseQuery, useCourses, useLibraryMedicines, useMe, useStudyHome } from "@/api/queries";
import { api } from "@/auth";
import { recentSearches } from "@/lib/recent";
import { useQuickLibrary } from "@/library/quick-notes";
import { Empty, Group, open, Quiet, Row, Screen, Search, Skeleton, Stack, T, useLook, type IconName } from "@/next/kit";
import type { SearchAnswer, SearchType } from "@/search/contract";
import { createIndex, type SearchDoc } from "@/search/engine";
import { FAMILIES } from "./families";
import { enc } from "./words";

/**
 * Search for a student: everything to learn, every feature and every setting from one field. Typing never waits: the
 * answers come from what is on the phone, with the engine that forgives small slips; the server's own search joins
 * below when typing pauses.
 */
type Kind = "lectures" | "subjects" | "notes" | "medicines" | "words" | "practise" | "app";
type Doc = SearchDoc & { type: Kind; to: string };
const KINDS: { id: Kind; title: string; icon: IconName }[] = [
  { id: "app", title: "In the app", icon: "settings" },
  { id: "subjects", title: "Subjects", icon: "book" },
  { id: "medicines", title: "Medicines", icon: "pill" },
  { id: "notes", title: "Notes", icon: "paper" },
  { id: "words", title: "Words and disorders", icon: "list" },
  { id: "lectures", title: "Lectures", icon: "play" },
  { id: "practise", title: "Practise and cases", icon: "game" },
];
const EACH = 5;
const FROM_SERVER: Partial<Record<SearchType, Kind>> = { lecture: "lectures", file: "lectures", module: "subjects", section: "subjects", note: "notes", medicine: "medicines", glossary: "words", case: "practise" };
const doc = (type: Kind, title: string, to: string, meta?: string, keywords?: string[], boost?: number): Doc => ({ id: `${type}:${to}`, type, title, to, meta, keywords, boost });

/** Features and settings, with the words people use for them. */
function places(o: { study: boolean; meds: boolean; practise: boolean; only: boolean }): Doc[] {
  const a = (title: string, to: string, meta: string, words: string[] = [], boost = 2) => doc("app", title, to, meta, words, boost);
  const p = (title: string, to: string, meta: string, words: string[] = []) => doc("practise", title, to, meta, words, 2);
  return [
    a("Doubts", "/doubts", "Ask, or help someone", ["question", "ask kavya", "help"]),
    a("Tasks", "/assignments", "What you have to send after a lecture", ["assignment", "homework", "hand in"]),
    a("Help", "/help", "Write to Kavya, report a problem", ["problem", "contact", "support", "bug"]),
    a("Settings", "/settings", "Night, vibration, PIN, text size", ["dark mode", "theme", "pin", "sound", "password", "log out", "sign out"]),
    a("Which notices I get", "/notification-settings", "Notices on this phone", ["notification", "sound", "reminder"]),
    a("Notices", "/notifications", "Everything VIBHA sent you", ["messages", "news"]),
    a("Certificates", "/certificates", "Your certificate and badges", ["badge", "letter"]),
    ...(o.study
      ? [
          a("Saved", "/saved", "Lines, sections and notes you kept", ["bookmark", "highlight", "my notes"]),
          a("Your map", "/map", "What you know, and what you mix up", ["weak topics", "progress"]),
          a("All notes", "/notes", "Short notes, and what each word means", ["library", "reference", "glossary", "criteria"]),
        ]
      : []),
    ...(o.only
      ? []
      : [
          a("My OPD day", "/clinic/opd", "The way, papers and reflection", ["clinic", "hospital", "reached"]),
          a("Send case papers", "/clinic/papers", "One PDF for each case", ["upload", "pdf", "case"]),
          a("Attendance", "/clinic/attendance", "Sessions you came to", ["absent", "missed", "leave"]),
          a("My cases", "/clinic/cases", "How many are done, and what is next", ["cases left", "case", "opd"]),
          a("My month", "/clinic/schedule", "Your OPD days and sessions", ["calendar", "schedule", "tomorrow", "when", "where"]),
          a("I can’t come", "/clinic/cant-come", "Ask for leave", ["leave", "absent", "sick", "holiday"]),
          a("Scan the code", "/clinic/scan", "Enter a session", ["qr", "attendance"]),
          a("Journal", "/journal", "Only you can read it", ["diary", "write"]),
          a("Calm", "/calm", "Breathing and other short helps", ["breathing", "stress", "relax", "care"]),
          a("Self checks", "/selfcheck", "Short questions about how you are", ["test", "screening", "care"]),
          a("Book a call", "/calls", "Talk to Kavya", ["phone", "call"]),
        ]),
    ...(o.meds ? [a("Medicines", "/medicines", "Dose, dangers, who it is for", ["drugs", "tablets"])] : []),
    ...(o.practise
      ? [
          p("Daily case", "/case/daily", "One patient a day"),
          p("Guess from clues", "/case/detective", "The fewer clues, the more points", ["detective", "clinic"]),
          p("Patient decisions", "/case/wwyd", "What would you do?", ["ethics", "refer"]),
          p("Quick quiz", "/game/quiz", "A few minutes, any topic", ["mcq", "questions"]),
          p("Mental state exam", "/game/mse", "Read what the patient says", ["mse"]),
          p("Leaderboard", "/game/leaderboard", "This week’s points", ["points", "rank"]),
          p("Exam practice", "/prep", "Questions by subject, mock tests", ["exam", "mcq", "mock"]),
          p("Mock interview", "/interview", "Five questions, the way a panel asks", ["viva", "interview"]),
          p("Casebook", "/casebook", "Patients to read and think through", ["cases"]),
          p("Psychology Lab", "/lab", "Try famous experiments yourself", ["experiment"]),
        ]
      : []),
  ];
}

function useSettled<V>(value: V, ms: number): V {
  const [v, setV] = React.useState(value);
  React.useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

export function StudentSearch() {
  const params = useLocalSearchParams<{ q?: string }>();
  const [text, setText] = React.useState(typeof params.q === "string" ? params.q.slice(0, 80) : "");
  const [only, setOnly] = React.useState<Kind | null>(null);
  const recent = recentSearches.use();
  const offline = useOffline();
  const me = useMe().data;
  const can = me?.access?.can;
  const lo = !!me?.access?.lecturesOnly;
  const study = can?.study !== false && !lo;
  const medsOn = can?.medicines !== false && !lo;
  const practise = can?.practice !== false && !lo;

  const courses = useCourses();
  const weeks = useQueries({ queries: (courses.data?.courses ?? []).map((c) => courseQuery(c.id)) });
  const weeksKey = weeks.map((w) => w.dataUpdatedAt).join(",");
  const home = useStudyHome(study);
  const notes = useNotes(study);
  const terms = useTerms(study);
  const meds = useLibraryMedicines(medsOn);
  const quick = useQuickLibrary(study);

  const index = React.useMemo(() => {
    const out: Doc[] = places({ study, meds: medsOn, practise, only: lo });
    for (const w of weeks) for (const wk of w.data?.weeks ?? []) for (const l of wk.lessons) if (l.openable) out.push(doc("lectures", l.title, `/lecture/${enc(l.id)}`, `Lecture ${l.number}, week ${wk.num}`));
    for (const m of home.data?.modules ?? []) out.push(doc("subjects", m.title, `/study/${enc(m.id)}`, FAMILIES.find((f) => f.modules.includes(m.id))?.title, [m.tagline], 3));
    for (const n of notes.data?.notes ?? []) out.push(doc("notes", n.title, `/notes/${enc(n.id)}`, n.tagline || "Summary"));
    for (const i of quick.data?.items ?? []) if (!/^(note|ref|med):/.test(i.key)) out.push(doc("notes", i.title, i.app, i.line, i.aka));
    for (const r of terms.data?.items ?? []) if (r.kind !== "medicine") out.push(doc("words", r.label, `/reference/${enc(r.slug)}`, r.summary, r.aliases));
    for (const r of meds.data?.rows ?? []) out.push(doc("medicines", r.name, `/medicine/${enc(r.id)}`, r.cls, [...r.brands, r.group, ...r.uses], 2));
    const seen = new Set<string>();
    return createIndex(out.filter((d) => !seen.has(d.id) && !!seen.add(d.id)));
    // weeksKey stands for the answer of every course.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weeksKey, home.data, notes.data, quick.data, terms.data, meds.data, study, medsOn, practise, lo]);

  const term = React.useDeferredValue(text).trim();
  const typing = term.length >= 2;
  const mine = React.useMemo(() => (typing ? index.search(term, { perType: only ? 40 : EACH, limit: 80 }).map((h) => h.doc) : []), [index, term, typing, only]);
  const asked = useSettled(term, 280);
  const server = useQuery({ queryKey: ["search", asked], queryFn: () => api.get<SearchAnswer>("/search", { query: { q: asked, perType: 6 } }), enabled: asked.length >= 2 && !offline, staleTime: 60_000, retry: false });
  const hits = React.useMemo(() => {
    const seen = new Set(mine.map((d) => d.to));
    const count = new Map<Kind, number>();
    for (const d of mine) count.set(d.type, (count.get(d.type) ?? 0) + 1);
    const out = [...mine];
    for (const r of asked === term ? (server.data?.results ?? []) : []) {
      const k = FROM_SERVER[r.type];
      if (!k || !r.app || seen.has(r.app) || (count.get(k) ?? 0) >= EACH) continue;
      count.set(k, (count.get(k) ?? 0) + 1);
      seen.add(r.app);
      out.push(doc(k, r.title, r.app, r.meta || undefined));
    }
    return out;
  }, [mine, server.data, asked, term]);
  const waiting = typing && !hits.length && (asked !== term || server.isFetching || courses.isLoading);
  // The kind with the best hit stands first.
  const order = [...new Set(hits.map((h) => h.type))];
  const shown = only && order.includes(only) ? [only] : order;
  const go = (to: string) => {
    if (text.trim().length > 1) recentSearches.add(text.trim());
    open(to);
  };
  return (
    <Screen title="Search" back testID="search">
      <Search value={text} onChange={(t) => { setText(t); setOnly(null); }} hint="Anything: a word, a medicine, leave" auto testID="search-field" />
      {!typing ? (
        <Stack gap={14}>
          {recent.length ? (
            <Group title="You looked for">
              {recent.map((r) => (
                <Row key={r} icon="clock" title={r} onPress={() => setText(r)} end={<Quiet icon="cross" label={`Forget ${r}`} onPress={() => recentSearches.remove(r)}>Forget</Quiet>} />
              ))}
            </Group>
          ) : null}
          <Group title="Try">
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              {["panic", "sertraline", "leave", "MSE", "night mode"].map((w) => (
                <View key={w}>
                  <Quiet onPress={() => setText(w)}>{w}</Quiet>
                </View>
              ))}
            </View>
          </Group>
        </Stack>
      ) : hits.length ? (
        <Stack gap={14}>
          {shown.map((k) => {
            const kind = KINDS.find((x) => x.id === k)!;
            const rows = hits.filter((h) => h.type === k);
            return (
              <Group key={k} title={kind.title}>
                {rows.map((h) => (
                  <Row key={h.id} icon={kind.icon} title={<Found text={h.title} word={term} />} label={[h.title, h.meta].filter(Boolean).join(", ")} sub={h.meta} onPress={() => go(h.to)} testID={`hit-${h.to}`} />
                ))}
                {!only && rows.length >= EACH ? (
                  <Quiet icon="down" onPress={() => setOnly(k)}>
                    {`More in ${kind.title.toLowerCase()}`}
                  </Quiet>
                ) : null}
              </Group>
            );
          })}
          {only ? (
            <Quiet icon="back" onPress={() => setOnly(null)}>
              Show everything again
            </Quiet>
          ) : null}
        </Stack>
      ) : waiting ? (
        <Skeleton kind="rows" n={4} />
      ) : (
        <Empty title={`Nothing for ${term}`} button="Ask a doubt" icon="message" onPress={() => open("/doubts/ask")} pose="think">
          {offline ? "You are offline, so only what is on your phone was searched." : "Try a shorter word, or ask. Kavya answers."}
        </Empty>
      )}
    </Screen>
  );
}

/** The word that was looked for, marked where it stands. */
function Found({ text, word }: { text: string; word: string }) {
  const { c } = useLook();
  const at = text.toLowerCase().indexOf(word.toLowerCase());
  if (at < 0) return <T v="bold">{text}</T>;
  return (
    <T v="bold">
      {text.slice(0, at)}
      <T tone="ink" style={{ backgroundColor: c.hi }}>
        {text.slice(at, at + word.length)}
      </T>
      {text.slice(at + word.length)}
    </T>
  );
}


