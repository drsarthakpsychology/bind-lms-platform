import type { PersistedClient } from "@tanstack/react-query-persist-client";
import { dehydrate, MutationCache, QueryCache, QueryClient, queryOptions, type Query, type QueryCache as QC, useMutation, useQuery, useQueryClient, type UseQueryResult } from "@tanstack/react-query";
import { Platform } from "react-native";

import { api, onSignedOut, session } from "@/auth";
import { config } from "@/lib/config";
import type * as C from "./contract";
import * as A from "./adapt";
import * as K from "./adapt-core";
import * as L from "./adapt-learn";
import { afterRestart, noteUnsure } from "./resend";
import { ApiFailure, retrySoon } from "./errors";
import { cacheStorage } from "./cache-store";
import { onWriteConflict } from "./client";
import { configureOnline, PROBE_TIMEOUT_MS } from "./online";
import { outbox } from "./outbox";

const DAY = 24 * 60 * 60 * 1000;

/** How long a saved answer is kept on the phone. */
export const KEEP_DAYS = 14;

/**
 * When a read tries again. Not reaching the server: up to three more times, waiting
 * longer each time (and while the phone is offline the tries wait for the internet
 * instead of failing). A call that ran out of time: once more (each one can take half
 * a minute). Our own server error: twice; when the server says the trouble is passing
 * (`retrySoon`: it could not reach its records for a moment), four times, so the
 * screen stays on its calm "Still trying" for about a quarter of a minute. Anything else (closed for you, not found) is
 * an answer, not bad luck, so it is not asked again.
 */
export function shouldRetry(count: number, error: unknown): boolean {
  if (!(error instanceof ApiFailure)) return count < 1;
  if (error.code === "network") return count < (error.details.timeout === true ? 1 : 3);
  if (error.code === "server_error") return count < (retrySoon(error) ? 4 : 2);
  if (error.code === "rate_limited") return count < 1;
  return false;
}

/** Waits of about 1, 2, 4, 8 seconds (up to 30), a little spread so many phones do not ask together. */
export function retryDelay(count: number, error?: unknown): number {
  const base = Math.min(30_000, 1000 * 2 ** count) * (error instanceof ApiFailure && error.code === "rate_limited" ? 5 : 1);
  return Math.round(base * (0.75 + Math.random() * 0.5));
}

/** Queued writes (src/api/queued.ts) keep trying much longer: the student's work must arrive. */
export function shouldRetryWrite(count: number, error: unknown): boolean {
  if (!(error instanceof ApiFailure)) return false;
  if (error.code === "network" || retrySoon(error)) return count < 8;
  if (error.code === "server_error" || error.code === "rate_limited") return count < 4;
  return false;
}

/** Most queries in memory at once. Above it, the oldest ones no screen is showing are let go (memory on small phones). */
export const CACHE_MAX = 400;

/** Drop the least recently loaded queries nobody is watching until the cache is back under `max`. */
export function capCache(cache: QC, max = CACHE_MAX): void {
  const all = cache.getAll();
  if (all.length <= max) return;
  const idle = all.filter((q) => q.getObserversCount() === 0 && q.state.fetchStatus !== "fetching").sort((a, b) => a.state.dataUpdatedAt - b.state.dataUpdatedAt);
  const extra = all.length - Math.floor(max * 0.8);
  for (const q of idle.slice(0, extra)) cache.remove(q as Query);
}

/**
 * The default for refreshing when the app comes back to the front. On a phone it is off here:
 * src/api/lifecycle.ts refreshes the screen in front first and queues the rest, instead of every
 * open screen asking at once. A query that sets its own `false` (a quiz) is never refreshed there
 * either. On the web the browser tab's focus works as before.
 */
export const focusRefetch = (): boolean => Platform.OS === "web";

/**
 * Server data. TanStack Query keeps a copy of every answer, shows it at once
 * the next time the screen opens, and refreshes it quietly. The copy is kept
 * on the phone between launches (two weeks, so a student who was away still
 * opens on their content; clinic pages say when it was updated) and wiped on
 * sign-out. Video addresses
 * and test questions are never kept.
 *
 * networkMode "offlineFirst": the first try always goes out (the offline flag
 * can never block a read that would have worked), and only the retries wait
 * for the internet when the phone is offline.
 */
export const queryClient = new QueryClient({
  queryCache: new QueryCache(),
  mutationCache: new MutationCache(),
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: KEEP_DAYS * DAY,
      networkMode: "offlineFirst",
      retry: shouldRetry,
      retryDelay,
      refetchOnReconnect: true,
      refetchOnWindowFocus: focusRefetch,
    },
    // Screens' own sends (post a doubt, an admin action) fail at once with their message, as before.
    // Only the queued writes wait for the internet (src/api/queued.ts).
    mutations: { retry: false, networkMode: "always" },
  },
});

let capping = false;
queryClient.getQueryCache().subscribe((e) => {
  if (e.type !== "added" || capping) return;
  capping = true;
  // After the add has finished: removing inside the event would run under the cache's own update.
  setTimeout(() => {
    capping = false;
    capCache(queryClient.getQueryCache());
  }, 0);
});

/**
 * The most each of the phone's two copies may hold (characters of JSON); over it, the
 * oldest answers are left out (tab screens are kept first). Both are read when the app
 * opens, so they are kept to what a small phone reads in a moment.
 *  - the everyday copy: Today, clinic, progress, lists. Small, written often.
 *  - the reading copy: lesson text, notes, medicines. Bigger, and it seldom changes,
 *    so it has its own file and is written only when something in it did.
 */
export const PERSIST_MAX_CHARS = 1_500_000;
export const PERSIST_TEXT_CHARS = 6_000_000;
/** Reading matter (the first word of the key). */
export const TEXT_KEYS = new Set(["section", "module", "figure", "library", "quick-notes", "quick-note", "note", "notes", "term", "terms", "practise-read"]);
const isText = (q: { queryKey: readonly unknown[] }) => TEXT_KEYS.has(String(q.queryKey[0]));

/** The copy to write: everything if it fits, else tab screens first and then the newest. */
export function fitCache(client: PersistedClient, max = PERSIST_MAX_CHARS): PersistedClient {
  const whole = JSON.stringify(client);
  if (whole.length <= max) return client;
  const queries = client.clientState.queries;
  const rest = whole.length - queries.reduce((n, q) => n + JSON.stringify(q).length + 1, 0);
  const order = [...queries].sort((a, b) => {
    const ra = a.queryKey.length === 1 ? 0 : 1;
    const rb = b.queryKey.length === 1 ? 0 : 1;
    return ra - rb || b.state.dataUpdatedAt - a.state.dataUpdatedAt;
  });
  let used = rest;
  const keep = new Set<(typeof queries)[number]>();
  for (const q of order) {
    const n = JSON.stringify(q).length + 1;
    if (used + n > max) continue;
    used += n;
    keep.add(q);
  }
  return { ...client, clientState: { ...client.clientState, queries: queries.filter((q) => keep.has(q)) } };
}

type DehydratedQuery = PersistedClient["clientState"]["queries"][number];

/** One answer's data as text, kept while the answer is unchanged. */
type DataText = { data: unknown; at: number; text: string };

/**
 * Remembers each answer's data as text between saves. TanStack keeps the same data object
 * while an answer has not changed (a refresh that brings the same answer keeps it too), and
 * every change moves `dataUpdatedAt`, so the text is reused only when both match. Only answers
 * that changed since the last save are turned into text again (the bulk of the 1.5 MB).
 */
export function createTextMemo() {
  let texts = new Map<string, DataText>();
  let made = 0;
  const DATA_MARK = "__vibha_data_7f3c__";
  const slot = `"data":"${DATA_MARK}"`;
  return {
    /** The query as JSON text, the same text JSON.stringify(q) gives. */
    query(q: DehydratedQuery, seen: Map<string, DataText>): string {
      const data = q.state.data;
      if (data === undefined || data === null || typeof data !== "object") return JSON.stringify(q);
      const had = texts.get(q.queryHash);
      let entry: DataText;
      if (had && had.data === data && had.at === q.state.dataUpdatedAt) entry = had;
      else {
        const text = JSON.stringify(data) as string | undefined;
        if (text === undefined) return JSON.stringify(q);
        made += 1;
        entry = { data, at: q.state.dataUpdatedAt, text };
      }
      seen.set(q.queryHash, entry);
      const shell = JSON.stringify({ ...q, state: { ...q.state, data: DATA_MARK } });
      const at = shell.indexOf(slot);
      if (at < 0) return JSON.stringify(q);
      return shell.slice(0, at) + `"data":${entry.text}` + shell.slice(at + slot.length);
    },
    /** Keep only the answers written this time (the rest left the cache). */
    keep(seen: Map<string, DataText>): void {
      texts = seen;
    },
    clear(): void {
      texts = new Map();
    },
    /** How many answers' data were turned into text so far (tests). */
    made: () => made,
  };
}
export type TextMemo = ReturnType<typeof createTextMemo>;

/**
 * The copy to write, as text, turning the data into text only once: each query is written out
 * once, its size counted from that, and the kept ones joined into the whole. Same choice of
 * queries as `fitCache`. With a memo, answers unchanged since the last save reuse their text.
 */
export function serializeCache(client: PersistedClient, max = PERSIST_MAX_CHARS, memo?: TextMemo): string {
  const MARK = "__vibha_queries__";
  const shell = JSON.stringify({ ...client, clientState: { ...client.clientState, queries: [MARK] } });
  const slot = `"queries":["${MARK}"]`;
  const at = shell.lastIndexOf(slot);
  const queries = client.clientState.queries;
  const seen = new Map<string, DataText>();
  const parts = queries.map((q) => (memo ? memo.query(q, seen) : JSON.stringify(q)));
  memo?.keep(seen);
  const base = shell.length - (MARK.length + 2);
  let total = base + Math.max(0, parts.length - 1);
  for (const t of parts) total += t.length;
  let kept = parts;
  if (total > max) {
    const order = queries.map((q, i) => i).sort((a, b) => {
      const qa = queries[a]!;
      const qb = queries[b]!;
      const ra = qa.queryKey.length === 1 ? 0 : 1;
      const rb = qb.queryKey.length === 1 ? 0 : 1;
      return ra - rb || qb.state.dataUpdatedAt - qa.state.dataUpdatedAt;
    });
    let used = base;
    const keep = new Set<number>();
    for (const i of order) {
      const n = parts[i]!.length + 1;
      if (used + n > max) continue;
      used += n;
      keep.add(i);
    }
    kept = parts.filter((_, i) => keep.has(i));
  }
  if (at < 0) return JSON.stringify(fitCache(client, max));
  return shell.slice(0, at) + `"queries":[${kept.join(",")}]` + shell.slice(at + slot.length);
}

/** How often the phone's copy of the cache is written while answers keep arriving (and at once when the app leaves the front). */
export const SAVE_EVERY_MS = 8_000;
/** The longest a due save waits for a quiet moment before it is written anyway. */
export const SAVE_IDLE_WAIT_MS = 4_000;

type Storage = { getItem: (k: string) => Promise<string | null>; setItem: (k: string, v: string) => Promise<void>; removeItem: (k: string) => Promise<void> };
/** Runs `fn` when the app is not busy (no touch or animation work waiting); returns a cancel. */
export type WhenIdle = (fn: () => void) => () => void;

type IdleGlobal = { requestIdleCallback?: (fn: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (h: number) => void };
/** React Native's idle callback (after the frame's touches and animations), with a time limit so a save is never put off for long. */
export const whenIdle: WhenIdle = (fn) => {
  const g = globalThis as unknown as IdleGlobal;
  if (typeof g.requestIdleCallback === "function") {
    const h = g.requestIdleCallback(fn, { timeout: SAVE_IDLE_WAIT_MS });
    return () => g.cancelIdleCallback?.(h);
  }
  const t = setTimeout(fn, 0);
  return () => clearTimeout(t);
};

/** What the server keeps once, as it said last time. Needed at the next start before anything was asked. */
const ONCE_KEY = "vibha.server.once";
async function saidOnce(): Promise<string[]> {
  try {
    const v: unknown = JSON.parse((await cacheStorage.getItem(ONCE_KEY)) ?? "[]");
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}
const noteOnce = (c: C.AppConfig): C.AppConfig => {
  void cacheStorage.setItem(ONCE_KEY, JSON.stringify(Array.isArray(c?.writesOnce) ? c.writesOnce : [])).catch(() => undefined);
  return c;
};

/**
 * Keeps the cache on the phone without holding up taps. A save is due at most every
 * SAVE_EVERY_MS (with the latest copy), and is then written in the next quiet moment, not in
 * the middle of a touch or an animation. Only answers that changed since the last save are
 * turned into text again (`createTextMemo`). When the app goes to the background the waiting
 * copy is written at once (`flush`), so nothing recent is lost if the phone closes it.
 * Writes go one after another; sign-out's remove drops a waiting save and the remembered text.
 * `keep` leaves out of a copy read back anything that must not be on the phone (a copy written
 * before a key joined the never-kept list). `shape` names the shape of the saved answers: a copy
 * of another shape gives back only the student's unsent work, never its answers.
 */
export function createCachePersister(storage: Storage, key: string, every = SAVE_EVERY_MS, idle: WhenIdle = whenIdle, keep?: (q: DehydratedQuery) => boolean, shape?: string) {
  let latest: PersistedClient | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let cancelIdle: (() => void) | null = null;
  let chain: Promise<void> = Promise.resolve();
  const memo = createTextMemo();
  const textMemo = createTextMemo();
  const textKey = `${key}.text`;
  /** What the reading copy held when it was last written (null: not known yet). */
  let textMark: string | null = null;
  const markOf = (qs: DehydratedQuery[]) => qs.map((q) => `${q.queryHash}@${q.state.dataUpdatedAt}`).join("|");
  const write = async (c: PersistedClient): Promise<void> => {
    const all = c.clientState.queries;
    const text = all.filter(isText);
    const rest = text.length ? { ...c, clientState: { ...c.clientState, queries: all.filter((q) => !isText(q)) } } : c;
    await storage.setItem(key, serializeCache(rest, PERSIST_MAX_CHARS, memo));
    const mark = markOf(text);
    if (mark === (textMark ?? "")) return;
    await storage.setItem(textKey, serializeCache({ ...c, clientState: { mutations: [], queries: text } }, PERSIST_TEXT_CHARS, textMemo));
    textMark = mark;
  };
  const read = async (k: string): Promise<PersistedClient | undefined> => {
    const text = await storage.getItem(k);
    if (!text) return undefined;
    const c = JSON.parse(text) as PersistedClient;
    if (!c?.clientState) return c;
    if (c.clientState.mutations?.length) {
      const { again, unsure } = afterRestart(c.clientState.mutations, await saidOnce());
      c.clientState.mutations = again;
      noteUnsure(unsure);
    }
    if (shape !== undefined && c.buster !== shape) return { ...c, buster: shape, clientState: { ...c.clientState, queries: [] } };
    return keep && c.clientState.queries ? { ...c, clientState: { ...c.clientState, queries: c.clientState.queries.filter(keep) } } : c;
  };
  const stop = () => {
    if (timer) clearTimeout(timer);
    timer = null;
    cancelIdle?.();
    cancelIdle = null;
  };
  const flush = (): Promise<void> => {
    stop();
    const c = latest;
    latest = null;
    if (!c) return chain;
    chain = chain.then(async () => {
      try {
        await write(c);
      } catch {
        /* the next save writes it again */
      }
    });
    return chain;
  };
  const due = () => {
    timer = null;
    cancelIdle = idle(() => {
      cancelIdle = null;
      void flush();
    });
  };
  return {
    persistClient: (c: PersistedClient): Promise<void> => {
      latest = c;
      if (!timer && !cancelIdle) timer = setTimeout(due, every);
      return Promise.resolve();
    },
    restoreClient: async (): Promise<PersistedClient | undefined> => {
      // The reading copy on its own trouble never costs the everyday one.
      const [main, text] = await Promise.all([read(key), read(textKey).catch(() => undefined)]);
      const more = text?.clientState?.queries;
      if (!main?.clientState || !more?.length) return main;
      textMark = markOf(more);
      return { ...main, clientState: { ...main.clientState, queries: [...main.clientState.queries, ...more] } };
    },
    removeClient: (): Promise<void> => {
      stop();
      latest = null;
      memo.clear();
      textMemo.clear();
      chain = chain.then(async () => {
        textMark = null;
        await Promise.all([storage.removeItem(key), storage.removeItem(textKey)]);
      }).catch(() => undefined);
      return chain;
    },
    /** Write the waiting copy now (the app is leaving the front). */
    flush,
    /** Answers turned into text so far (tests). */
    madeTexts: memo.made,
  };
}

/**
 * Keys that must never be written to the phone's cache: video addresses, test questions, and
 * every admin answer (other people's names, emails, phone numbers, messages and submissions;
 * clinic admin keys start with "admin" too). Admin screens load fresh after a restart.
 * Keys that start with "next" are both: only the student's own ones in NEXT_KEPT are saved, for a day without internet.
 */
export const NEVER_PERSIST = new Set(["stream", "checkpoint", "config", "game", "prepSet", "setup", "admin"]);
const NEXT_KEPT = new Set(["my-today", "my-opd-day", "reflections", "my-words"]);
const keepable = ({ queryKey: [first, second] }: { queryKey: readonly unknown[] }) => !NEVER_PERSIST.has(String(first)) && (first !== "next" || NEXT_KEPT.has(String(second)));

/**
 * The shape of the saved answers: worked out by the build from the files that define them
 * (app.config.ts `cacheShape`). An app update that did not touch those files keeps everything
 * saved on the phone; one that did starts fresh, but still sends unsent work.
 */
export const CACHE_SHAPE = `c4-${config.cacheShape}`;
export const persister = createCachePersister(cacheStorage, "vibha.cache.v1", SAVE_EVERY_MS, whenIdle, keepable, CACHE_SHAPE);
export const persistOptions = {
  persister,
  maxAge: KEEP_DAYS * DAY,
  buster: CACHE_SHAPE,
  dehydrateOptions: {
    shouldDehydrateQuery: (q: { queryKey: readonly unknown[]; state: { status: string } }) => q.state.status === "success" && keepable(q),
    // Queued writes that have no answer yet are kept on the phone and sent after a restart: those waiting for the
    // internet, and those on their way on a slow connection. Which of these are sent again: src/api/resend.ts.
    shouldDehydrateMutation: (m: { options: { mutationKey?: readonly unknown[] }; state: { isPaused: boolean; status?: string } }) => (m.state.isPaused || m.state.status === "pending") && m.options.mutationKey?.[0] === "write",
  },
};

// 409 on a write: it was already done, is still being done, or something changed meanwhile.
// The screens in front read their data again; the write is never sent again by itself.
onWriteConflict(() => void queryClient.invalidateQueries({ type: "active" }));

configureOnline({
  probe: () => api.get("/config", { auth: false, timeoutMs: PROBE_TIMEOUT_MS }),
  // Back online: send the waiting saves, and load again whatever could not load
  // (without cutting short a load that is already on its way).
  onBack: () => {
    void outbox.flush().catch(() => undefined);
    void queryClient.refetchQueries({ type: "active", predicate: (q) => q.state.status === "error" }, { cancelRefetch: false });
  },
});

/**
 * After a crash (Try again): drop the saved server answers, one of which may be what broke,
 * but keep the writes still waiting for the internet (a finished attempt, a note). Clearing the
 * whole client used to throw those away for good. The phone's copy is rewritten with only them.
 */
export async function dropCachedAnswers(): Promise<void> {
  api.forgetHeld();
  queryClient.getQueryCache().clear();
  const clientState = dehydrate(queryClient, { shouldDehydrateQuery: () => false, shouldDehydrateMutation: persistOptions.dehydrateOptions.shouldDehydrateMutation });
  try {
    if (clientState.mutations.length) {
      await persister.persistClient({ timestamp: Date.now(), buster: persistOptions.buster, clientState });
      await persister.flush();
    }
    else await persister.removeClient();
  } catch {
    /* the next save writes it again */
  }
}

onSignedOut(() => {
  api.forgetHeld();
  queryClient.clear();
  void persister.removeClient();
});

export const keys = {
  config: ["config"] as const,
  me: ["me"] as const,
  home: ["home"] as const,
  courses: ["courses"] as const,
  course: (id: string) => ["course", id] as const,
  lecture: (id: string) => ["lecture", id] as const,
  notifications: ["notifications"] as const,
  notification: (id: string) => ["notification", id] as const,
  prefs: ["prefs"] as const,
  settings: ["settings"] as const,
  doubts: (mine: boolean) => ["doubts", mine ? "mine" : "all"] as const,
  doubt: (id: string) => ["doubt", id] as const,
  study: ["study"] as const,
  module: (id: string) => ["module", id] as const,
  section: (m: string, s: string) => ["section", m, s] as const,
  learn: ["learn"] as const,
  checkpoint: (m: string, n: number) => ["checkpoint", m, n] as const,
  figure: (id: string) => ["figure", id] as const,
  progress: ["progress"] as const,
  achievements: ["achievements"] as const,
  verify: (id: string) => ["verify", id] as const,
  material: (id: string) => ["material", id] as const,
  admin: (part: string, arg = "") => ["admin", part, arg] as const,
};

/** Home, with today's quests (Home.quests). */
export type HomeData = C.Home;

/** The signed-in account. Every answer also refreshes the copy the session keeps. */
export const useMe = () =>
  useQuery({
    queryKey: keys.me,
    queryFn: async () => {
      const me = A.meView(await api.get<C.Me>("/me"));
      await session.setMe(me);
      return me;
    },
    initialData: () => session.store.get().me ?? undefined,
    initialDataUpdatedAt: 0,
  });
export const useConfig = () => useQuery(qo.config());

const enc = encodeURIComponent;
const MIN = 60_000;
/** How long loaded-ahead checkpoint questions stay in memory. */
export const CHECKPOINT_KEEP_MS = 5 * MIN;

/**
 * Every read as a ready-made query (key, how to load it, how long it stays
 * fresh), so a screen's hook and the prefetcher (src/api/prefetch.ts) ask
 * for exactly the same thing and the second ask is free.
 * Fresh for: the default 30 seconds for what changes as the student works
 * (Home, progress, Practise); minutes for course and module outlines and
 * reading (the screens that change them refresh them at once); an hour for
 * the medicine library. A screen that opens on a fresh copy does not call the server.
 */
export const qo = {
  config: () => queryOptions({ queryKey: keys.config, queryFn: async () => noteOnce(await api.get<C.AppConfig>("/config", { auth: false })), staleTime: 10 * MIN }),
  home: () => queryOptions({ queryKey: keys.home, queryFn: async () => K.homeView(await api.get<unknown>("/home")) }),
  courses: () => queryOptions({ queryKey: keys.courses, queryFn: async () => L.courseListView(await api.get<unknown>("/courses")), staleTime: 2 * MIN }),
  course: (id: string) => queryOptions({ queryKey: keys.course(id), queryFn: async () => L.courseDetailView(await api.get<unknown>(`/courses/${enc(id)}`)), enabled: id.length > 0, staleTime: 2 * MIN }),
  lecture: (id: string) => queryOptions({ queryKey: keys.lecture(id), queryFn: async () => K.lectureView(await api.get<unknown>(`/lectures/${enc(id)}`)) }),
  notifications: () => queryOptions({ queryKey: keys.notifications, queryFn: async () => L.notificationListView(await api.get<unknown>("/notifications", { query: { limit: 50 } })) }),
  notification: (id: string) => queryOptions({ queryKey: keys.notification(id), queryFn: async () => K.notificationDetailView(await api.get<unknown>(`/notifications/${enc(id)}`)) }),
  settings: () => queryOptions({ queryKey: keys.settings, queryFn: () => api.get<C.Settings>("/settings") }),
  doubts: (mine: boolean) => queryOptions({ queryKey: keys.doubts(mine), queryFn: async () => L.doubtListView(await api.get<unknown>("/doubts", { query: { mine: mine ? 1 : undefined, limit: 50 } })) }),
  doubt: (id: string) => queryOptions({ queryKey: keys.doubt(id), queryFn: async () => L.doubtThreadView(await api.get<unknown>(`/doubts/${enc(id)}`)) }),
  study: () => queryOptions({ queryKey: keys.study, queryFn: async () => L.studyHomeView(await api.get<unknown>("/study/modules")) }),
  module: (id: string) => queryOptions({ queryKey: keys.module(id), queryFn: async () => L.moduleDetailView(await api.get<unknown>(`/study/modules/${enc(id)}`)), staleTime: 5 * MIN }),
  section: (m: string, s: string) => queryOptions({ queryKey: keys.section(m, s), queryFn: async () => L.sectionContentView(await api.get<unknown>(`/study/modules/${enc(m)}/sections/${enc(s)}`)), staleTime: 10 * MIN }),
  learn: () => queryOptions({ queryKey: keys.learn, queryFn: () => api.get<C.LearnStateResult>("/study/state") }),
  progress: () => queryOptions({ queryKey: keys.progress, queryFn: async () => L.progressView(await api.get<unknown>("/progress")) }),
  achievements: () => queryOptions({ queryKey: keys.achievements, queryFn: async () => L.achievementsView(await api.get<unknown>("/achievements")) }),
  /**
   * A checkpoint sitting's questions (never their answers). Loaded ahead from the module and kept in
   * memory only, for a few minutes (never written to the phone: "checkpoint" is in NEVER_PERSIST).
   * Never refreshed under an open quiz: the questions must not change while the student answers.
   * The quiz screen drops it after an answer is sent, so the next sitting is fresh.
   */
  checkpoint: (m: string, n: number) =>
    queryOptions({
      queryKey: keys.checkpoint(m, n),
      queryFn: () => api.get<C.CheckpointContent>(`/study/modules/${enc(m)}/checkpoints/${n}`),
      enabled: m.length > 0 && Number.isFinite(n),
      // Never stale while open, so a load-ahead cannot swap questions under a sitting;
      // gcTime still drops an unused copy after a few minutes.
      staleTime: Infinity,
      gcTime: CHECKPOINT_KEEP_MS,
      refetchOnMount: false,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
    }),
  medicines: () => queryOptions({ queryKey: ["library", "medicines"] as const, queryFn: () => api.get<C.MedicineList>("/library/medicines"), staleTime: 60 * MIN }),
  material: (id: string) => queryOptions({ queryKey: keys.material(id), queryFn: () => api.get<C.Material>(`/materials/${enc(id)}`) }),
};

export const useHome = () => useQuery(qo.home());
export const useCourses = () => useQuery(qo.courses());
/** The same as qo.course (Search reads every course with useQueries). */
export const courseQuery = qo.course;
export const useCourse = (id: string) => useQuery(qo.course(id));
export const useLecture = (id: string) => useQuery(qo.lecture(id));
export const useNotifications = () => useQuery(qo.notifications());
export const useNotification = (id: string) => useQuery(qo.notification(id));
export const useSettings = () => useQuery(qo.settings());
export const useDoubts = (mine: boolean) => useQuery(qo.doubts(mine));
export const useDoubt = (id: string) => useQuery(qo.doubt(id));
export const useStudyHome = (enabled = true) => useQuery({ ...qo.study(), enabled });
export const useModule = (id: string) => useQuery(qo.module(id));
export const useSection = (m: string, s: string) => useQuery(qo.section(m, s));
export const useLearnState = () => useQuery(qo.learn());
export const useCheckpoint = (m: string, n: number) => useQuery(qo.checkpoint(m, n));
export const useFigure = (id: string) => useQuery({ queryKey: keys.figure(id), queryFn: () => api.get<C.Figure>(`/study/figures/${enc(id)}`), staleTime: 24 * 60 * MIN });
export const useProgress = () => useQuery(qo.progress());
export const useAchievements = () => useQuery(qo.achievements());
/** The medicine library as the contract has it (GET /library/medicines): search uses it. */
export const useLibraryMedicines = (enabled = true) => useQuery({ ...qo.medicines(), enabled });
export const useMaterial = (id: string) => useQuery(qo.material(id));
export const useVerify = (id: string) => useQuery({ queryKey: keys.verify(id), queryFn: () => api.get<C.CertificateVerification>(`/public/certificates/${enc(id)}`, { auth: false }), enabled: id.length > 0 });

/* Practise, Exam Prep and the Library read the server's own routes from src/practise (src/practise/contract.ts). */

export { useMutation, useQueryClient };
export type { UseQueryResult };
