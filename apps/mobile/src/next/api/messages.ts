/**
 * Messages, Kavya's side: what the nine screens read and send (docs/plans-next/messages.md).
 *
 * Everything that waits for him is one list of `Talk`s, put together here from the routes the server has today
 * (doubts, email replies, reports, calls, team updates). The mock (src/next/mock/messages.ts) answers the same
 * addresses. What the server can not do yet is hidden in the live app through `can`.
 */
import { keepPreviousData, queryOptions, useQuery } from "@tanstack/react-query";

import { arr, bool, emailReportFrom, formFrom, formsFrom, num, obj, safeDoubt, safeDoubts, safeMessages, str, studentMessagesFrom, strOr } from "@/admin/safe";
import type * as A from "@/admin/contract";
import type * as X from "@/admin/extra";
import { formEditFrom } from "@/admin/form-build";
import { failedFrom, waitingFrom, wallFrom, type WallReport } from "@/admin/live";
import type * as W from "@/api/contract";
import { SLOW_JOB_TIMEOUT_MS } from "@/api/client";
import { ApiFailure } from "@/api/errors";
import { queryClient } from "@/api/queries";
import { queueWrite } from "@/api/queued";
import { api } from "@/auth";
import { readAdminCalls } from "@/calls/api";
import { board as placeBoard } from "./opd-live";
import { talksFrom, type Talk, type Team } from "@/next/messages/talks";

const MOCK = process.env.EXPO_PUBLIC_API_MODE === "mock";

/** What still waits for the server. False: the part is not shown in the live app. */
export const can = {
  /** Pictures from the phone need a place of their own on the server, and a line between two parts has none. */
  pictures: MOCK,
  /** GET /admin/emails/design: designed emails sent before. */
  designsBefore: MOCK,
} as const;

const enc = encodeURIComponent;
const SLOW = { timeoutMs: SLOW_JOB_TIMEOUT_MS };
const get = (path: string, query?: Record<string, string | number | undefined>) => api.get<unknown>(path, query ? { query } : undefined);

/** Every page of a list (the server sends 100 or 200 at a time). */
async function all(path: string, query: Record<string, string | number | undefined>, most = 25): Promise<unknown> {
  const first = obj(await get(path, query));
  const items = [...arr(first.items)];
  let cursor = strOr(first.nextCursor);
  for (let i = 1; cursor && i < most; i++) {
    const page = obj(await get(path, { ...query, cursor }));
    items.push(...arr(page.items));
    const next = strOr(page.nextCursor);
    cursor = next === cursor ? null : next;
  }
  return { ...first, items, nextCursor: null };
}

/* ------------------------------------------------------------- the inbox */

export type Inbox = { talks: Talk[]; /** Parts that did not load, in words. */ missing: string[]; canWrite: boolean; batches: { id: string; name: string }[] };

const teamUpdates = (v: unknown): { teams: Map<string, string>; list: W.ClinicTeamUpdate[] } => {
  const d = obj(v);
  return {
    teams: new Map(arr(d.teams).map((t) => [str(obj(t).id), str(obj(t).cohortName)])),
    list: arr(d.updates)
      .map((x) => {
        const u = obj(x);
        const replies = arr(u.replies).map((y) => {
          const r = obj(y);
          return { ...(r as unknown as W.ClinicTeamReply), id: str(r.id), text: str(r.text), at: str(r.at), authorName: strOr(r.authorName), from: r.from === "admin" ? ("admin" as const) : r.from === "lead" ? ("lead" as const) : ("member" as const), memberId: strOr(r.memberId), memberName: strOr(r.memberName) };
        });
        return { id: str(u.id), teamId: strOr(u.teamId), teamName: str(u.teamName, "Team"), authorName: strOr(u.authorName), text: str(u.text), at: str(u.at), edited: bool(u.edited), canEdit: bool(u.canEdit), canDelete: bool(u.canDelete), removed: bool(u.removed), replies };
      })
      .filter((u) => u.id && !u.removed),
  };
};

export const messagesQo = {
  inbox: () =>
    queryOptions({
      queryKey: ["next", "conversations", "list"],
      queryFn: async (): Promise<Inbox> => {
        const parts = await Promise.allSettled([all("/admin/doubts", { limit: 100 }), get("/admin/inbox"), get("/admin/wall-reports"), get("/admin/calls"), get("/clinic/admin/team-updates")]);
        const [doubts, inbox, reports, calls, teams] = parts;
        // Nothing at all came: that is a fault. One part missing: the rest is still worth reading, and it says so.
        if (doubts.status === "rejected" && inbox.status === "rejected") throw doubts.reason;
        const v = (p: PromiseSettledResult<unknown>) => (p.status === "fulfilled" ? p.value : null);
        // A part this server does not have is not a fault.
        const failed = (p: PromiseSettledResult<unknown>) => p.status === "rejected" && !(p.reason instanceof ApiFailure && (p.reason.code === "not_found" || p.reason.code === "unavailable" || p.reason.code === "forbidden"));
        const box = obj(v(inbox));
        const d = safeDoubts(v(doubts));
        const t = teamUpdates(v(teams));
        const raw = new Map(arr(obj(v(doubts)).items).map((x) => [str(obj(x).id), obj(x)]));
        return {
          talks: talksFrom({
            doubts: d.items,
            batchName: (id) => d.cohorts.find((c) => c.id === id)?.name ?? null,
            people: new Map(arr(box.threads).map((x) => [str(obj(x).id), { id: strOr(obj(x).authorId), batch: strOr(obj(x).cohortName), body: str(obj(x).body), reason: str(obj(x).reason) }])),
            lastAt: (id) => strOr(raw.get(id)?.lastReplyAt),
            emails: arr(box.emails).map((x) => {
              const e = obj(x);
              return { id: str(e.id), from: str(e.fromName) || str(e.fromEmail) || "Someone", email: str(e.fromEmail), subject: str(e.subject, "(no subject)"), body: str(e.body), at: str(e.receivedAt), studentId: strOr(e.studentId), about: strOr(e.about) };
            }).filter((e) => e.id),
            reports: wallFrom(v(reports)).map((r): WallReport & { doubtId: string | null; where: string | null; canHide: boolean } => {
              const x = obj(arr(obj(v(reports)).items).find((i) => str(obj(i).id) === r.id));
              // Only a whole doubt can be hidden from here, not one answer in it and not a person.
              return { ...r, doubtId: strOr(x.doubtId), where: strOr(x.where), canHide: !!strOr(x.doubtId) && x.kind !== "reply" && !strOr(x.replyId) && x.about !== "person" };
            }),
            calls: readAdminCalls(v(calls)),
            updates: t.list,
            teamBatch: (id) => (id ? (t.teams.get(id) ?? null) : null),
            now: Date.now(),
          }),
          missing: [failed(doubts) ? "Doubts" : "", failed(inbox) ? "Emails" : "", failed(reports) ? "Reports" : "", failed(calls) ? "Calls" : "", failed(teams) ? "Team messages" : ""].filter(Boolean),
          canWrite: bool(box.canWrite, true),
          batches: d.cohorts,
        };
      },
    }),
  thread: (ref: string) => queryOptions({ queryKey: ["next", "conversations", "thread", ref], queryFn: async () => safeDoubt(await get(`/doubts/${enc(ref)}`)) }),
};
export const useInbox = (on = true) => useQuery({ ...messagesQo.inbox(), enabled: on });
/** Everything one student ever asked, answered or not. */
export const useAsked = (studentId: string | null) =>
  useQuery({ queryKey: ["next", "conversations", "asked", studentId ?? ""], enabled: !!studentId, queryFn: async () => safeDoubts(await all("/admin/doubts", { limit: 100, student: studentId ?? undefined })).items });
/** One doubt or concern with all its answers. */
export const useThread = (ref: string | null) => useQuery({ ...messagesQo.thread(ref ?? ""), enabled: !!ref });

export type ConcernNotes = { ready: boolean; canWrite: boolean; notes: { id: string; body: string; author: string; createdAt: string }[] };
const notesFrom = (v: unknown): ConcernNotes => {
  const d = obj(v);
  return { ready: d.ready === true, canWrite: d.canWrite === true, notes: arr(d.notes).map(obj).map((n) => ({ id: str(n.id), body: str(n.body), author: str(n.author, "An admin"), createdAt: str(n.createdAt) })).filter((n) => n.id) };
};
const notesKey = (ref: string) => ["next", "conversations", "notes", ref];
/** What the admins wrote for themselves on a private concern. Not there before its database step, or on an older server: no box. */
export const useConcernNotes = (ref: string | null) => useQuery({ queryKey: notesKey(ref ?? ""), enabled: !!ref, retry: false, queryFn: async () => notesFrom(await get(`/admin/doubts/${enc(ref!)}/notes`)) });
export const keepNotes = (ref: string, v: ConcernNotes) => queryClient.setQueryData(notesKey(ref), v);

/* ------------------------------------------------------- answering (M2) */

export const HIDE_REASONS = ["It names or describes a real person", "It gives away answers", "The words hurt someone", "It does not belong here"] as const;

export const talkCalls = {
  /** The same answer for everybody who asked it. The one that failed is named, the others are answered. */
  answer: async (refs: string[], text: string): Promise<void> => {
    // Many at once: the server answers them one after another, and a second try posts nothing twice.
    if (refs.length > 1 && refs.length <= 20) {
      const r = obj(await queueWrite({ method: "POST", path: "/admin/doubts/reply-many", body: { ids: refs, text }, scope: "answer-many" }));
      const failed = arr(r.failed).length;
      if (failed) throw new ApiFailure("server_error", `${refs.length - failed} of ${refs.length} got it. Open it again for the others.`, 500);
      return;
    }
    const r = await Promise.allSettled(refs.map((ref) => queueWrite({ method: "POST", path: `/admin/doubts/${enc(ref)}/reply`, body: { text }, scope: `answer:${ref}` })));
    const bad = r.filter((x): x is PromiseRejectedResult => x.status === "rejected");
    if (bad.length === refs.length) throw bad[0]!.reason;
    if (bad.length) throw new ApiFailure("server_error", `${refs.length - bad.length} of ${refs.length} got it. Open it again for the others.`, 500);
  },
  draft: async (ref: string): Promise<string> => str(obj(await api.post<unknown>(`/admin/doubts/${enc(ref)}/draft`, {})).text),
  hide: (ref: string, hidden: boolean, reason?: string) => api.post<unknown>(`/admin/doubts/${enc(ref)}/hide`, { hidden, ...(reason ? { reason } : {}) }),
  /** A note only admins read. Answers the whole list. */
  note: async (ref: string, text: string) => notesFrom(await queueWrite({ method: "POST", path: `/admin/doubts/${enc(ref)}/notes`, body: { text }, scope: `note:${ref}` })),
  /** Without a reply. The reason is for the student. */
  closeConcern: (ref: string, reason: string) => api.post<unknown>(`/admin/doubts/${enc(ref)}/close`, reason ? { reason } : {}),
  closeReport: (id: string) => api.post<unknown>(`/admin/wall-reports/${enc(id)}/close`, {}),
  replyEmail: (id: string, text: string, key?: string) => api.post<unknown>(`/admin/inbox/emails/${enc(id)}/reply`, { text }, key ? { key } : undefined),
  /** Marked as read: it leaves the list, the email itself stays on the website. */
  archive: (id: string) => api.post<unknown>(`/admin/inbox/emails/${enc(id)}/read`, {}),
  call: (body: W.CallDecideBody, key?: string) => api.post<unknown>("/admin/calls/decide", body, key ? { key } : undefined),
  replyTeam: (updateId: string, text: string, memberId?: string, key?: string) => api.post<unknown>(`/clinic/admin/team-updates/${enc(updateId)}/replies`, { text, ...(memberId ? { memberId } : {}) }, key ? { key } : undefined),
  removeTeam: (updateId: string) => api.del<unknown>(`/clinic/admin/team-updates/${enc(updateId)}`),
};

/* ----------------------------------------------------- new message (M3) */

export type Person = { id: string; name: string; roll: string | null; batch: string | null; batchId: string | null; email: string; ended: boolean };
export type Group = { id: string; name: string; sub: string; count: number };
export type OpdGroup = { date: string; ids: string[] };
export type Audience = { people: Person[]; batches: Group[]; courses: Group[]; everyone: number };

/** Who can be written to: students, batches, courses. */
export const useAudience = () =>
  useQuery({
    queryKey: ["next", "conversations", "audience"],
    queryFn: async (): Promise<Audience> => {
      const [s, m] = await Promise.all([all("/admin/students", { limit: 200 }), get("/admin/messages")]);
      const box = safeMessages(m);
      return {
        people: arr(obj(s).items).map((x): Person => {
          const p = obj(x);
          const c = obj(arr(p.cohorts)[0]);
          return { id: str(p.id), name: str(p.name, "Student"), roll: strOr(p.rollNumber), batch: strOr(c.name) ?? strOr(p.cohort), batchId: strOr(c.id), email: str(p.email), ended: p.status === "ended" };
        }).filter((p) => p.id),
        batches: box.cohorts.map((c) => ({ id: c.id, name: c.name, count: c.members, sub: c.status === "ended" ? "Ended" : "" })),
        courses: box.courses.map((c) => ({ id: c.id, name: c.title, count: c.members, sub: "" })),
        everyone: box.students,
      };
    },
    staleTime: 60_000,
  });

/** The teams of the running batches, with their people. */
export const useTeams = (batchIds: string[], on: boolean) =>
  useQuery({
    queryKey: ["next", "conversations", "teams", batchIds.join(",")],
    enabled: on && batchIds.length > 0,
    staleTime: 60_000,
    queryFn: async (): Promise<Team[]> => {
      const lists = await Promise.all(batchIds.slice(0, 6).map((cohort) => get("/clinic/admin/opd/teams", { cohort })));
      const seen = new Set<string>();
      return lists.flatMap((v) =>
        arr(obj(v).teams).flatMap((t) => {
          const x = obj(t);
          const id = str(x.id);
          if (!id || seen.has(id)) return [];
          seen.add(id);
          const members = arr(x.members).map((m) => ({ id: str(obj(m).userId), name: str(obj(m).name, "Student") })).filter((m) => m.id);
          return [{ id, name: str(x.name, "Team"), half: x.batch === "evening" ? ("evening" as const) : ("morning" as const), members }];
        }),
      );
    },
  });

/** The coming OPD days with everybody who comes, sorted by day. */
export async function opdGroups(batchIds: string[]): Promise<OpdGroup[]> {
  const ids = batchIds.slice(0, 6);
  // The board knows only the next day of each. Who comes on a later day too stands in the schedule.
  const [boards, plans] = await Promise.all([Promise.all(ids.map((cohort) => get("/clinic/admin/opd/board", { cohort }))), Promise.all(ids.map((cohort) => placeBoard(cohort).catch(() => null)))]);
  const days = new Map<string, Set<string>>();
  const put = (date: string, id: string) => {
    if (date && id) days.set(date, (days.get(date) ?? new Set()).add(id));
  };
  for (const b of boards) for (const r of arr(obj(b).rows)) put(str(obj(obj(r).next).date), str(obj(r).userId));
  for (const p of plans) for (const s of p?.sessions ?? []) if (s.date >= p!.from) for (const x of s.people) put(s.date, x.userId);
  return [...days].map(([date, people]) => ({ date, ids: [...people] })).sort((a, b) => a.date.localeCompare(b.date));
}
export const useOpdGroups = (batchIds: string[], on: boolean) => useQuery({ queryKey: ["next", "conversations", "opd-groups", batchIds.join(",")], enabled: on && batchIds.length > 0, staleTime: 60_000, queryFn: () => opdGroups(batchIds) });

const NUDGES: W.NudgeKind[] = ["pdf", "assignments", "attendance", "quiet", "any"];
/** Who owes something, in plain words, with the text for it. */
export const useOwes = (on: boolean) =>
  useQuery({
    queryKey: ["next", "conversations", "owes"],
    enabled: on,
    queryFn: async (): Promise<W.AdminNudge> => {
      const r = obj(await get("/admin/nudge"));
      const t = obj(r.texts);
      return {
        v: 1,
        canSend: bool(r.canSend),
        students: arr(r.students).map(obj).map((s) => ({ id: str(s.id), name: str(s.name, "Student"), roll: strOr(s.roll), owes: arr(s.owes).map(obj).map((o) => ({ key: str(o.key) as "pdf", label: str(o.label) })) })).filter((s) => s.id),
        texts: Object.fromEntries(NUDGES.map((k) => [k, { title: str(obj(t[k]).title), text: str(obj(t[k]).text) }])) as W.AdminNudge["texts"],
      };
    },
  });

/** One designed email: ready parts, one below another. `{first_name}` becomes the name. */
export type DesignPart =
  | { id: string; kind: "heading"; text: string }
  | { id: string; kind: "text"; text: string }
  | { id: string; kind: "picture"; uri: string | null; words: string }
  | { id: string; kind: "button"; text: string; link: string }
  | { id: string; kind: "facts"; rows: { name: string; value: string }[] }
  | { id: string; kind: "line" };
export type Design = { subject: string; parts: DesignPart[] };
export type DesignBefore = { id: string; at: string; to: string; design: Design };
export const useDesignsBefore = (on: boolean) =>
  useQuery({
    queryKey: ["next", "conversations", "designs"],
    enabled: on && can.designsBefore,
    queryFn: async (): Promise<DesignBefore[]> => arr<DesignBefore>(obj(await get("/admin/emails/design")).items),
  });

export type To =
  | { kind: "people"; ids: string[] }
  | { kind: "team"; id: string; name: string; ids: string[] }
  | { kind: "day"; date: string; ids: string[] }
  | { kind: "batch"; id: string; name: string; count: number }
  | { kind: "course"; id: string; name: string; count: number }
  | { kind: "everyone"; count: number }
  | { kind: "owes"; owes: Exclude<W.NudgeKind, "any">; ids: string[] }
  | { kind: "form"; formId: string; name: string; ids: string[] | "all"; count: number };
export type NewMessage = { to: To; title: string; text: string; email: boolean; tomorrow: boolean; askRead: boolean; design?: Design | null; toWords: string };
export type SendReport = { sent: number; failed: number; tomorrow: number; id: string | null; /** What the server says when it did not go to everybody. */ told?: string };

const target = (to: To) => (to.kind === "batch" ? { to: "cohort", toId: to.id } : to.kind === "course" ? { to: "course", toId: to.id } : to.kind === "everyone" ? { to: "everyone" } : { to: "students", userIds: "ids" in to && Array.isArray(to.ids) ? to.ids : [] });
export async function sendMessage(m: NewMessage): Promise<SendReport> {
  const { to } = m;
  if (to.kind === "form") {
    const r = emailReportFrom(await api.post<unknown>(`/admin/forms/${enc(to.formId)}/email`, { submissionIds: to.ids, subject: m.title, body: m.text }, SLOW));
    return { sent: r.sent, failed: r.failed, tomorrow: r.queued ?? 0, id: null };
  }
  if (m.design) {
    const r = obj(await api.post<unknown>("/admin/emails/designed", { action: "send", ...target(to), ...emailParts(m.design) }, SLOW));
    return { sent: num(r.sent), failed: num(r.failed), tomorrow: num(r.waiting), id: null };
  }
  // Always said to the server: one that cannot wait until tomorrow refuses, it never sends now instead.
  const extra = { ...(m.tomorrow ? { when: "tomorrow_9" } : {}), ...(m.askRead ? { askRead: true } : {}), ...(MOCK ? { toWords: m.toWords } : {}) };
  // The day's own words come from the server. Sent for tomorrow, or with I have read it, it goes the normal way.
  if (to.kind === "owes" && !m.tomorrow && !m.askRead) {
    const told = str(obj(await api.post<unknown>("/admin/nudge", { kind: to.owes, userIds: to.ids, title: m.title, text: m.text, alsoEmail: m.email }, SLOW)).message);
    return { sent: to.ids.length, failed: 0, tomorrow: 0, id: null, ...(told ? { told } : {}) };
  }
  const r = obj(await queueWrite({ method: "POST", path: "/admin/messages", body: { ...target(to), title: m.title, body: m.text, alsoEmail: m.email, ...extra }, scope: "message", ...SLOW }));
  return { sent: num(r.sent ?? r.created), failed: num(r.emailFailed), tomorrow: num(r.emailQueued), id: strOr(r.batchId) };
}
/** The parts as the server knows them. A name is {{first_name}} there, and day, time and place are lines of text. */
export function emailParts(d: Design): { subject: string; parts: W.EmailPart[] } {
  const fill = (t: string) => t.trim().replace(/\{(first_name|name)\}/g, "{{$1}}");
  return {
    subject: fill(d.subject),
    parts: d.parts.flatMap((p): W.EmailPart[] => {
      if (p.kind === "heading" || p.kind === "text") return p.text.trim() ? [{ kind: p.kind, text: fill(p.text) }] : [];
      if (p.kind === "button") return [{ kind: "button", label: fill(p.text), url: p.link.trim() }];
      if (p.kind === "picture") return p.uri ? [{ kind: "picture", url: p.uri, ...(p.words.trim() ? { alt: p.words.trim() } : {}) }] : [];
      if (p.kind === "facts") {
        const rows = p.rows.filter((r) => r.value.trim());
        return rows.length ? [{ kind: "text", text: rows.map((r) => `${r.name}: ${fill(r.value)}`).join("\n") }] : [];
      }
      return [];
    }),
  };
}
export const testDesign = (design: Design) => api.post<unknown>("/admin/emails/designed", { action: "test", ...emailParts(design) }, SLOW);

/** Tomorrow at 9 and I have read it came with one database step: the list of waiting messages says if it is in. */
async function readWaiting(): Promise<{ ready: boolean; items: SentLater[] }> {
  const v = obj(await get("/admin/messages/scheduled"));
  return { ready: v.ready === true, items: arr(v.items).map(obj).map((x) => ({ id: str(x.id), title: str(x.title, "Message"), to: str(x.to, "students"), at: str(x.at), error: strOr(x.error) })).filter((x) => x.id && x.at) };
}
export const useSendParts = (): { tomorrow: boolean; askRead: boolean } => {
  const ready = useQuery({ queryKey: ["next", "sent", "later"], staleTime: 60_000, queryFn: readWaiting }).data?.ready === true;
  return { tomorrow: ready, askRead: ready };
};

/* ------------------------------------------------------------ sent (M5) */

export type Sent = { id: string; title: string; to: string; at: string; total: number; opened: number; read: number | null; byEmail: boolean };
export type SentLater = { id: string; title: string; to: string; at: string; /** Why it did not go. */ error: string | null };
export const useSent = () =>
  useQuery({
    queryKey: ["next", "sent", "list"],
    queryFn: async (): Promise<{ sent: Sent[]; later: SentLater[] }> => {
      const [v, wait] = await Promise.all([get("/admin/messages"), readWaiting().catch(() => ({ ready: false, items: [] as SentLater[] }))]);
      const raw = new Map(arr(obj(v).batches).map((x) => [str(obj(x).batchId), obj(x)]));
      return {
        sent: safeMessages(v).batches.map((b) => {
          const r = raw.get(b.batchId) ?? {};
          return { id: b.batchId, title: b.title, to: str(r.to) || (b.total === 1 ? "1 student" : `${b.total} students`), at: b.sentAt, total: b.total, opened: b.opened, read: typeof r.read === "number" ? r.read : null, byEmail: bool(r.byEmail) };
        }),
        later: wait.items,
      };
    },
  });
export const cancelLater = (id: string) => api.del<unknown>(`/admin/messages/scheduled/${enc(id)}`);

export type MailState = "arrived" | "opened" | "back" | "waits";
const MAIL: Record<string, MailState> = { arrived: "arrived", opened: "opened", came_back: "back", failed: "back", waiting: "waits" };
export type SentPerson = { id: string; name: string; state: "read" | "opened" | "not"; at: string | null; mail: MailState | null };
export type SentOne = Sent & { text: string; design: Design | null; askRead: boolean; people: SentPerson[] };
export const useSentOne = (id: string) =>
  useQuery({
    queryKey: ["next", "sent", "one", id],
    enabled: !!id,
    queryFn: async (): Promise<SentOne> => {
      const r = obj(await get(`/admin/messages/${enc(id)}`));
      const raw = arr(r.people).map(obj);
      const people = raw.map((p): SentPerson => ({ id: str(p.userId), name: str(p.name, "Student"), state: strOr(p.readAt) ? "read" : strOr(p.openedAt) ? "opened" : "not", at: strOr(p.readAt) ?? strOr(p.openedAt), mail: MAIL[str(p.email)] ?? null })).filter((p) => p.id);
      const total = num(r.total, people.length);
      return { id: str(r.batchId, id), title: str(r.title, "Message"), to: total === 1 ? (people[0]?.name ?? "1 student") : `${total} students`, at: str(r.sentAt), total, opened: people.filter((p) => p.state !== "not").length, read: bool(r.askRead) ? people.filter((p) => p.state === "read").length : null, byEmail: raw.some((p) => !!strOr(p.email)), text: str(r.text), design: null, askRead: bool(r.askRead), people };
    },
  });

/** Everything sent to one student and what came back, newest first. */
export const useStudentMail = (id: string) => useQuery({ queryKey: ["admin", "student-msgs", id, "next"], enabled: !!id, queryFn: async () => studentMessagesFrom(await get(`/admin/students/${enc(id)}/messages`)).items });

/* ------------------------------------------- emails that did not go (M6) */

export type Stuck = ReturnType<typeof waitingFrom> & { failed: ReturnType<typeof failedFrom>["items"] };
export const stuckCount = (s: Stuck) => new Set([...s.bounced.map((b) => b.email), ...s.failed.map((f) => f.to)]).size;
export const useStuck = () =>
  useQuery({
    queryKey: ["admin", "waiting-emails", "next"],
    queryFn: async (): Promise<Stuck> => {
      const [w, f] = await Promise.all([get("/admin/emails/waiting"), get("/admin/emails/failed")]);
      return { ...waitingFrom(w), failed: failedFrom(f).items };
    },
  });
export const mailCalls = {
  again: async (ids: string[] | null) => {
    const r = obj(await api.post<unknown>("/admin/emails/failed/retry", { ids }, SLOW));
    return { sent: num(r.sent), failed: num(r.failed) };
  },
  takeOff: (ids: string[]) => api.post<unknown>("/admin/emails/failed/clear", { ids }),
  sendWaiting: async () => {
    const r = obj(await api.post<unknown>("/admin/emails/waiting", {}, SLOW));
    return { sent: num(r.sent), left: num(r.left) };
  },
  correct: (userId: string, email: string) => api.post<unknown>("/admin/emails/address", { userId, email }),
};

/* ---------------------------------------------------- forms (M7, M8, M9) */

export type FormRow = X.FormRow & { fresh: number };
export const useForms = () =>
  useQuery({
    queryKey: ["admin", "forms3", "next"],
    queryFn: async (): Promise<{ items: FormRow[]; canWrite: boolean }> => {
      const v = obj(await get("/admin/forms"));
      const fresh = new Map(arr(v.forms).map((f) => [str(obj(f).id), num(obj(f).fresh)]));
      return { items: formsFrom(v).items.map((f) => ({ ...f, fresh: fresh.get(f.id) ?? 0 })), canWrite: bool(v.canWrite, true) };
    },
  });
export const useForm = (id: string) => useQuery({ queryKey: ["admin", "form3", id, "next"], enabled: !!id, queryFn: async () => formFrom(await all(`/admin/forms/${enc(id)}`, { limit: 500 }), id), placeholderData: keepPreviousData });
export const useFormEdit = (id: string) => useQuery({ queryKey: ["admin", "form-edit", id, "next"], enabled: !!id, staleTime: 0, queryFn: async () => formEditFrom(await get(`/admin/forms/${enc(id)}/edit`)) });
export const formCalls = {
  save: async (id: string, body: A.AdminFormDraft) => str(obj(await (id ? api.put<unknown>(`/admin/forms/${enc(id)}/edit`, body) : api.post<unknown>("/admin/forms", body))).id),
  change: (id: string, action: "open" | "close" | "copy" | "remove") => api.post<A.AdminFormChanged>(`/admin/forms/${enc(id)}/change`, { action }),
};
