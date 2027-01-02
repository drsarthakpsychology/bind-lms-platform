import { queryOptions, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import * as React from "react";

import type * as C from "@/api/contract";
import { choiceWithout, keepWhileTyping } from "@/api/choice";
import { SLOW_JOB_TIMEOUT_MS } from "@/api/client";
import { ApiFailure, messageOf } from "@/api/errors";
import { keys } from "@/api/queries";
import { api } from "@/auth";
import { toast } from "@/lib/toast";
import { haptic } from "@/lib/haptics";
import type * as A from "./contract";
import type * as X from "./extra";
import { guarded, useAdminRole, type AdminAction } from "./role";
import { formEditFrom } from "./form-build";
import { anyoneResultFrom, arr, badgesFrom, certListFrom, certTypesFrom, cohortFrom, cohortsFrom, courseTasksFrom, drawingFrom, emailReportFrom, enquiriesFrom, formFrom, formsFrom, inboxFrom, issueResultFrom, lectureReviewFrom, needHelpFrom, thisWeekFrom, newKeyFrom, num, obj, peopleFrom, personPageFrom, previewFrom, pushPrefsFrom, safeActivity, safeDoubt, safeDoubts, safeHome, safeMessages, safeStudent, safeStudentList, signOffsFrom, studentDetailsFrom, studentMessagesFrom, studioFrom, studioSettingsFrom, submissionsFrom, systemFrom } from "./safe";

/** Admin server data. Every key starts with "admin" so one call refreshes it all after an action. */
const k = keys.admin;
const enc = encodeURIComponent;
/** Slow server jobs (bulk email, issuing, badges): minutes, not the usual 30 seconds. */
const SLOW = { timeoutMs: SLOW_JOB_TIMEOUT_MS };
const get = (path: string, query?: Record<string, string | number | undefined>) => api.get<unknown>(path, query ? { query } : undefined);

/**
 * Every page of a list the screen filters and counts on the phone. The server
 * stops at its own page size (200 students, 100 doubts or hand-ins) and sends
 * a `nextCursor`; the screens read only the first page, so a big cohort lost
 * students past the 200th and older open doubts never showed as waiting.
 * Stops after `maxPages` so a server that loops cannot hold the screen.
 */
export async function getAll(path: string, query: Record<string, string | number | undefined>, maxPages = 25): Promise<unknown> {
  const first = obj(await get(path, query));
  const items = [...arr(first.items)];
  let cursor = typeof first.nextCursor === "string" && first.nextCursor ? first.nextCursor : null;
  const seen = new Set<string>();
  for (let i = 1; cursor && i < maxPages && !seen.has(cursor); i++) {
    seen.add(cursor);
    const page = obj(await get(path, { ...query, cursor }));
    items.push(...arr(page.items));
    cursor = typeof page.nextCursor === "string" && page.nextCursor ? page.nextCursor : null;
  }
  return { ...first, items, nextCursor: null };
}

/** The admin tabs' first reads as ready-made queries: the hooks below use them, and the app loads them at open (src/api/prefetch.ts). */
export const adminQo = {
  home: () => queryOptions({ queryKey: k("home3"), queryFn: async () => safeHome(await get("/admin/home")) }),
  students: () => queryOptions({ queryKey: k("students3", JSON.stringify({})), queryFn: async () => safeStudentList(await getAll("/admin/students", { search: undefined, cohort: undefined, flag: undefined, limit: 200 })) }),
  activity: () => queryOptions({ queryKey: k("activity3"), queryFn: async () => safeActivity(await get("/admin/activity", { view: "all" })) }),
  inbox: () => queryOptions({ queryKey: k("inbox3"), queryFn: async () => inboxFrom(await get("/admin/inbox")) }),
};
export const useAdminHome = () => useQuery(adminQo.home());
export const useStudents = (q: { search?: string; cohort?: string; flag?: string } = {}) => {
  const queryKey = k("students3", JSON.stringify(q));
  return useQuery({ queryKey, queryFn: async () => safeStudentList(await getAll("/admin/students", { search: q.search, cohort: q.cohort, flag: q.flag, limit: 200 })), placeholderData: keepWhileTyping(queryKey, choiceWithout("search")) });
};
export const useStudentProfile = (id: string) => useQuery({ queryKey: k("profile3", id), queryFn: async () => safeStudent(await get(`/admin/students/${enc(id)}`)), enabled: id.length > 0 });
export const useStudentCredentials = (id: string) => useQuery({ queryKey: k("student-creds", id), queryFn: async () => certListFrom(await getAll("/admin/certificates/issued", { student: id, limit: 200 })), enabled: id.length > 0 });
export const useStudentMessages = (id: string) => useQuery({ queryKey: k("student-msgs", id), queryFn: async () => studentMessagesFrom(await get(`/admin/students/${enc(id)}/messages`)), enabled: id.length > 0 });
/** The personal details an admin can change, and the last change. An older server has no such route: the screen then shows nothing extra. */
export const useStudentDetails = (id: string) => useQuery({ queryKey: k("student-details", id), queryFn: async () => studentDetailsFrom(await get(`/admin/students/${enc(id)}/details`)), enabled: id.length > 0, retry: false });
export const useStudentDoubts = (id: string) => useQuery({ queryKey: k("student-doubts", id), queryFn: async () => safeDoubts(await getAll("/admin/doubts", { student: id, limit: 100 })), enabled: id.length > 0 });

export const useActivity = () => useQuery(adminQo.activity());
/** How the week went (`back`: 1 is last week). An older week never changes much: the last answer stays while the next loads. */
export const useThisWeek = (back: number) => useQuery({ queryKey: k("this-week", String(back)), queryFn: async () => thisWeekFrom(await get("/admin/this-week", { back })) });
export const useNeedHelp = () => useQuery({ queryKey: k("need-help"), queryFn: async () => needHelpFrom(await get("/admin/need-help")) });

export const useBatches = () => useQuery({ queryKey: k("batches3"), queryFn: async () => safeMessages(await get("/admin/messages")) });
export const useInbox = () => useQuery(adminQo.inbox());
/** An email in the inbox. The server sends them with the inbox, so this reads the same answer. */
export const useInboxThread = (id: string) =>
  useQuery({
    queryKey: k("inbox3"),
    queryFn: async () => inboxFrom(await get("/admin/inbox")),
    select: (d): X.InboxThread => {
      const t = d.emails.find((e) => e.id === id);
      if (!t) throw new ApiFailure("not_found", "That email has been answered or moved.", 404);
      return t;
    },
  });

export const useAdminDoubts = (kind: "" | "doubt" | "complaint") => useQuery({ queryKey: k("doubts3", kind), queryFn: async () => safeDoubts(await getAll("/admin/doubts", { kind: kind || undefined, limit: 100 })) });
export const useAdminDoubt = (id: string) => useQuery({ queryKey: k("doubt3", id), queryFn: async () => safeDoubt(await get(`/doubts/${enc(id)}`)) });

export const useSubmissions = (status: "pending" | "graded" | "") => useQuery({ queryKey: k("submissions3", status), queryFn: async () => submissionsFrom(await getAll("/admin/submissions", { status: status || undefined, limit: 100 })) });
/**
 * One lecture's task review: every row of the roster (tab "all", every page),
 * so the tabs, the name filter and a decision all answer on the phone at once.
 * Stops after 10 pages of 200 so a looping server cannot hold the screen.
 */
export async function getLectureReview(lessonId: string): Promise<X.LectureReview> {
  const path = `/admin/submissions/lessons/${enc(lessonId)}`;
  const first = lectureReviewFrom(await get(path, { tab: "all", pageSize: 200, page: 1 }));
  // One row per student: a roster that shifts between pages must not show anyone twice.
  const byStudent = new Map(first.items.map((r) => [r.studentId, r]));
  for (let p = 2; p <= Math.min(first.pages, 10); p++) for (const r of lectureReviewFrom(await get(path, { tab: "all", pageSize: 200, page: p })).items) if (!byStudent.has(r.studentId)) byStudent.set(r.studentId, r);
  const items = [...byStudent.values()];
  return { ...first, items, page: 1, pages: 1, total: items.length };
}
export const useLectureReview = (lessonId: string) => useQuery({ queryKey: k("task-review12", lessonId), queryFn: () => getLectureReview(lessonId), enabled: lessonId.length > 0 });
/** Lectures with a task in each course, with their counts (Learning and Review). An older server without the route gives none. */
export function useTaskLectures(courseIds: string[]): { lectures: X.TaskLecture[]; loading: boolean; missing: boolean } {
  const qs = useQueries({ queries: courseIds.map((id) => ({ queryKey: k("course-tasks12", id), queryFn: async () => courseTasksFrom(await get(`/admin/submissions/courses/${enc(id)}`)), retry: false, staleTime: 30_000 })) });
  return {
    lectures: qs.flatMap((q) => q.data ?? []),
    loading: qs.some((q) => q.isPending && q.fetchStatus !== "idle"),
    missing: qs.length > 0 && qs.every((q) => q.error instanceof ApiFailure && q.error.code === "not_found"),
  };
}
export const useSignOffs = () => useQuery({ queryKey: k("signoffs"), queryFn: async () => signOffsFrom(await get("/admin/review/signoffs")) });

export const useCohorts = () => useQuery({ queryKey: k("cohorts4"), queryFn: async () => cohortsFrom(await get("/admin/cohorts")) });
export const useCohort = (id: string) => useQuery({ queryKey: k("cohort4", id), queryFn: async () => cohortFrom(await get(`/admin/cohorts/${enc(id)}`), id), enabled: id.length > 0 });

/** The pipeline: the server picks the quick view and counts each one. */
export const usePeople = (view: X.PeopleView = "all", q = "") => {
  const queryKey = k("people3", `${view}:${q}`);
  return useQuery({ queryKey, queryFn: async () => peopleFrom(await getAll("/admin/people", { view, q: q || undefined, limit: 500 })), placeholderData: keepWhileTyping(queryKey, (key) => String(key[2]).split(":")[0]) });
};
/** One person's record with the whole history. */
export const usePerson = (key: string) => useQuery({ queryKey: k("person4", key), queryFn: async () => personPageFrom(await get(`/admin/people/${enc(key)}`)), enabled: key.length > 0 });
export const useEnquiries = () => useQuery({ queryKey: k("enquiries3"), queryFn: async () => enquiriesFrom(peopleFrom(await getAll("/admin/people", { view: "all", enquiries: 1, limit: 500 }))) });

export const useCertificates = (f: { q?: string; type?: string; status?: string } = {}) => {
  const queryKey = k("certificates3", JSON.stringify(f));
  return useQuery({ queryKey, queryFn: async () => certListFrom(await getAll("/admin/certificates/issued", { q: f.q || undefined, type: f.type || undefined, status: f.status || undefined, limit: 200 })), placeholderData: keepWhileTyping(queryKey, choiceWithout("q")) });
};
export const useStudioOptions = () => useQuery({ queryKey: k("studio3"), queryFn: async () => studioFrom(await get("/admin/certificates/studio")), staleTime: 10 * 60_000 });
export const useBadges = () => useQuery({ queryKey: k("badges"), queryFn: async () => badgesFrom(await get("/admin/badges")) });
export const useStudioSettings = () => useQuery({ queryKey: k("studio-settings2"), queryFn: async () => studioSettingsFrom(await get("/admin/certificates/settings")) });
export const useCertTypes = () => useQuery({ queryKey: k("cert-types"), queryFn: async () => certTypesFrom(await get("/admin/certificates/types")) });
/** Students who do not have this certificate yet, ready ones first (checks everyone, so only on request). */
export const useEligible = (typeId: string | null) => useQuery({ queryKey: k("eligible", typeId ?? ""), queryFn: async () => arr<{ id: string; name: string; reason: string }>(obj(await get(`/admin/certificates/types/${enc(typeId ?? "")}/eligible`)).items), enabled: !!typeId, staleTime: 60_000 });
/** Attendance of the students picked for a certificate, and what the batch of the certificate needs (it only warns). Quiet on an older server. */
export function useCertAttendance(userIds: string[], cohortId: string | null = null) {
  const ids = [...new Set(userIds)].sort().slice(0, 500);
  return useQuery({
    queryKey: k("cert-attendance", `${cohortId ?? ""}:${ids.join(",")}`),
    queryFn: async (): Promise<X.CertAttendance> => {
      const r = obj(await api.post<unknown>("/admin/certificates/attendance", { userIds: ids, ...(cohortId ? { cohortId } : {}) }));
      const pct = obj(r.percent);
      const min = obj(r.min);
      return { min: Object.fromEntries(Object.entries(min).map(([id, v]) => [id, num(v)])), percent: Object.fromEntries(Object.entries(pct).map(([id, v]) => [id, typeof v === "number" ? v : null])), cases: Object.fromEntries(Object.entries(obj(r.cases)).map(([id, v]) => [id, v ? { done: num(obj(v).done), needed: num(obj(v).needed) } : null])) };
    },
    enabled: ids.length > 0,
    staleTime: 60_000,
    retry: false,
  });
}
/** Whose certificate a drawing key is for: the person, not their place in the list. */
const drawnPerson = (key: readonly unknown[]) => {
  const [body, showing] = JSON.parse(String(key[2])) as [X.StudioIssueInput | null, number];
  return body?.recipients[showing]?.userId ?? null;
};
/** The certificate as the student will get it: the server's own drawing, fetched once the wording settles. The last drawing stays while the wording changes, never under another person's name. */
export const useCertDrawing = (body: X.StudioIssueInput | null, showing: number) => {
  const queryKey = k("cert-drawing", JSON.stringify([body, showing]));
  return useQuery({ queryKey, queryFn: async () => drawingFrom(await api.post<unknown>("/admin/certificates/preview", { ...body, showing })), enabled: !!body, placeholderData: keepWhileTyping(queryKey, drawnPerson), staleTime: 5 * 60_000 });
};
export const useForms = () => useQuery({ queryKey: k("forms3"), queryFn: async () => formsFrom(await get("/admin/forms")) });
export const useFormEdit = (id: string, enabled = true) => useQuery({ queryKey: k("form-edit", id), queryFn: async () => formEditFrom(await get(`/admin/forms/${enc(id)}/edit`)), enabled, staleTime: 0 });
export const useForm = (id: string, emailed: "" | "yes" | "no" = "") => useQuery({ queryKey: k("form3", `${id}:${emailed}`), queryFn: async () => formFrom(await getAll(`/admin/forms/${enc(id)}`, { emailed: emailed || undefined, limit: 500 }), id) });
export const usePushPrefs = () => useQuery({ queryKey: k("push-prefs"), queryFn: async () => pushPrefsFrom(await get("/admin/push-preferences")) });
export const useSystem = () => useQuery({ queryKey: k("system"), queryFn: async () => systemFrom(await get("/admin/system")) });

/** What the studio sends: the website's StudioIssueInput, with `replaces` for a correction. */
const issueBody = (b: X.StudioIssueInput, replaces?: string | null): A.StudioIssueBody => ({ ...b, replaces: replaces ?? b.replaces ?? null });

/** The most ids POST /admin/submissions/accept-many takes in one call. */
export const ACCEPT_MANY_MAX = 200;

/** Every write the admin screens make, in one place. */
export const adminCalls = {
  lock: (id: string, reason?: string) => api.post<A.LockResult>(`/admin/students/${enc(id)}/lock`, { reason } satisfies A.LockBody),
  unlock: (id: string) => api.post<A.LockResult>(`/admin/students/${enc(id)}/unlock`, {}),
  loginLink: async (id: string): Promise<X.LoginLinkResult> => {
    const r = obj(await api.post<unknown>(`/admin/students/${enc(id)}/login-link`, {}));
    return { sent: r.sent !== false, emailed: r.emailed !== false, url: (r.url as string | null) ?? null, expiresAt: (r.expiresAt as string | null) ?? null };
  },
  /** Under a message with a reason why the team should not have the number. */
  decideNumber: (doubtId: string, keep: boolean) => api.post<unknown>(`/admin/doubts/${enc(doubtId)}/number`, { keep }),
  /** Hide one person's number from their OPD team, or show it again. */
  teamNumber: (id: string, hidden: boolean) => api.post<unknown>(`/admin/students/${enc(id)}/team-number`, { hidden }),
  saveStudentDetails: async (id: string, body: A.AdminDetailsValues & { rev?: string }) => {
    const r = obj(await api.post<unknown>(`/admin/students/${enc(id)}/details`, body));
    return { changed: arr<string>(r.changed), logged: r.logged !== false };
  },
  saveSignIn: async (id: string, body: A.AdminSignInBody): Promise<A.AdminSignInSaved> => {
    const r = obj(await api.post<unknown>(`/admin/students/${enc(id)}/sign-in`, body, SLOW));
    return { changed: r.changed !== false, logged: r.logged !== false, note: typeof r.note === "string" && r.note ? r.note : null };
  },
  allowPhoneChange: (userId: string) => api.post<C.AllowDeviceChangeResult>("/admin/devices/allow-change", { userId } satisfies C.AllowDeviceChangeBody),
  send: async (body: A.AdminSendBody): Promise<A.AdminSendResult> => {
    const r = obj(await api.post<unknown>("/admin/messages", body, SLOW));
    const sent = num(r.sent ?? r.created);
    return { sent, created: num(r.created, sent), emailed: num(r.emailed), emailFailed: num(r.emailFailed), batchId: (r.batchId as string | null) ?? null };
  },
  replyInbox: (id: string, text: string) => api.post<A.AdminReplyResult>(`/admin/inbox/emails/${enc(id)}/reply`, { text } satisfies A.AdminReplyBody),
  markRead: (id: string) => api.post<{ read: true }>(`/admin/inbox/emails/${enc(id)}/read`, {}),
  answerDoubt: (id: string, text: string) => api.post<A.AdminReplyResult>(`/admin/doubts/${enc(id)}/reply`, { text } satisfies A.AdminReplyBody),
  draftDoubt: async (id: string) => String(obj(await api.post<unknown>(`/admin/doubts/${enc(id)}/draft`, {})).text ?? ""),
  hideDoubt: (id: string, hidden: boolean) => api.post<{ hidden: boolean }>(`/admin/doubts/${enc(id)}/hide`, { hidden } satisfies A.HideBody),
  approve: (id: string) => api.post<A.ReviewResult>(`/admin/submissions/${enc(id)}/approve`, {}),
  grade: (id: string, body: X.GradeBody) => api.post<A.ReviewResult>(`/admin/submissions/${enc(id)}/grade`, body satisfies A.GradeBody),
  /** Lecture tasks (round 12). Each writes only if the hand-in is still as the reviewer saw it (409 otherwise). */
  acceptTask: (id: string, body: A.AcceptBody) => api.post<A.TaskReviewResult>(`/admin/submissions/${enc(id)}/accept`, body),
  redoTask: (id: string, note: string) => api.post<A.TaskReviewResult>(`/admin/submissions/${enc(id)}/redo`, { note } satisfies A.TaskNoteBody),
  rejectTask: (id: string, note: string) => api.post<A.TaskReviewResult>(`/admin/submissions/${enc(id)}/reject`, { note } satisfies A.TaskNoteBody),
  reopenTask: (id: string, note: string) => api.post<A.TaskReviewResult>(`/admin/submissions/${enc(id)}/reopen`, { note } satisfies A.TaskNoteBody),
  /** The server takes at most 200 ids a call: bigger ticks go in groups, and the counts add up. */
  acceptMany: async (ids: string[]): Promise<A.AcceptManyResult> => {
    const out = { accepted: 0, changed: 0 };
    for (let i = 0; i < ids.length; i += ACCEPT_MANY_MAX) {
      const r = obj(await api.post<unknown>("/admin/submissions/accept-many", { ids: ids.slice(i, i + ACCEPT_MANY_MAX) } satisfies A.AcceptManyBody));
      out.accepted += num(r.accepted);
      out.changed += num(r.changed);
    }
    return out;
  },
  remindNotSent: async (lessonId: string): Promise<A.RemindResult> => {
    const r = obj(await api.post<unknown>("/admin/submissions/remind", { lessonId } satisfies A.RemindBody));
    return { sent: num(r.sent), already: r.already === true };
  },
  submissionFile: (id: string, fileId: string) => api.get<A.AdminFileLink>(`/admin/submissions/${enc(id)}/files/${enc(fileId)}`),
  submissionAudio: (id: string) => api.get<A.AdminFileLink>(`/admin/submissions/${enc(id)}/audio`),
  signOff: (id: string, body: X.SignOffBody) => api.post<A.SignOffResult>(`/admin/review/signoffs/${enc(id)}`, body satisfies A.SignOffBody),
  /** Stage, then the follow-up date and the note when given: the website's three actions. */
  moveStage: async (key: string, body: X.MoveStageBody) => {
    await api.post<A.PersonSaved>(`/admin/people/${enc(key)}/stage`, { stage: body.stage } satisfies A.StageBody);
    if (body.followUpAt !== undefined) await api.post<A.PersonSaved>(`/admin/people/${enc(key)}/follow-up`, { date: body.followUpAt ? body.followUpAt.slice(0, 10) : "" } satisfies A.FollowUpBody);
    if (body.note?.trim()) await api.post<A.PersonSaved>(`/admin/people/${enc(key)}/activity`, { kind: "note", text: body.note.trim() } satisfies A.ActivityBody);
    return { saved: true as const };
  },
  issue: async (body: X.StudioIssueInput, replaces?: string | null) => issueResultFrom(await api.post<unknown>("/admin/certificates/issue", issueBody(body, replaces), SLOW)),
  preview: async (body: X.StudioIssueInput, showing?: number) => api.post<A.StudioPreview>("/admin/certificates/preview", { ...issueBody(body), showing }),
  revoke: (id: string, reason: string) => api.post<{ revoked: true }>(`/admin/certificates/${enc(id)}/revoke`, { reason } satisfies A.RevokeBody),
  resend: async (id: string, email = true): Promise<X.ResendResult> => ({ sent: obj(await api.post<unknown>(`/admin/certificates/${enc(id)}/resend`, { email } satisfies A.ResendBody)).notified !== false }),
  issueDraft: (id: string) => api.post<A.IssueDraftResult>(`/admin/certificates/${enc(id)}/issue-draft`, {}),
  sendWaitingCertificates: (): Promise<A.SendWaitingResult> => api.post<A.SendWaitingResult>("/admin/certificates/send-waiting", {}, SLOW),
  certificatePdf: (id: string) => api.get<A.AdminFileLink>(`/admin/certificates/${enc(id)}/pdf`),
  awardBadge: (id: string, userIds: string[]) => api.post<A.AwardBadgeResult>(`/admin/badges/${enc(id)}/award`, { userIds } satisfies A.AwardBadgeBody, SLOW),
  awardAllBadges: () => api.post<A.AwardAllResult>("/admin/badges/award-all", {}, SLOW),
  note: (key: string, text: string, kind: A.ActivityBody["kind"] = "note") => api.post<A.PersonSaved>(`/admin/people/${enc(key)}/activity`, { kind, text } satisfies A.ActivityBody),
  invite: async (key: string, name?: string): Promise<X.LoginLinkResult> => {
    const r = obj(await api.post<unknown>(`/admin/people/${enc(key)}/invite`, { name } satisfies A.InviteBody));
    if (r.sent === false) throw new ApiFailure("bad_request", typeof r.reason === "string" && r.reason ? r.reason : "The invitation could not be sent.", 400);
    return { sent: true, emailed: true };
  },
  markPaid: (key: string, paid: boolean, amount?: number | null, note?: string | null) => api.post<A.MarkPaidResult>(`/admin/people/${enc(key)}/paid`, { paid, amount: amount ?? null, ...(note ? { note } : {}) } satisfies A.MarkPaidBody),
  contactPeople: async (body: X.BulkContactBody) => emailReportFrom(await api.post<unknown>("/admin/people/email", { keys: body.keys, subject: body.subject, body: body.text } satisfies A.PeopleEmailBody, SLOW)),
  whatsappPeople: async (keys: string[], text: string) => arr<A.PeopleWhatsAppResult["links"][number]>(obj(await api.post<unknown>("/admin/people/whatsapp", { keys, text } satisfies A.PeopleWhatsAppBody)).links),
  sendWaitingPeople: () => api.post<A.PeopleSendWaitingResult>("/admin/people/email/send-waiting", {}, SLOW),
  emailForm: async (id: string, body: X.FormEmailBody) => emailReportFrom(await api.post<unknown>(`/admin/forms/${enc(id)}/email`, { submissionIds: body.ids, subject: body.subject, body: body.text } satisfies A.FormEmailBody, SLOW)),
  previewFormEmail: async (id: string, submissionId: string, subject: string, text: string) => previewFrom(await api.post<unknown>(`/admin/forms/${enc(id)}/email/preview`, { submissionId, subject, body: text } satisfies A.FormEmailPreviewBody)),
  createForm: (body: A.AdminFormDraft) => api.post<A.AdminFormSaved>("/admin/forms", body),
  updateForm: (id: string, body: A.AdminFormDraft) => api.put<A.AdminFormSaved>(`/admin/forms/${enc(id)}/edit`, body),
  changeForm: (id: string, action: "open" | "close" | "copy" | "remove") => api.post<A.AdminFormChanged>(`/admin/forms/${enc(id)}/change`, { action }),
  sendWaitingForm: (id: string) => api.post<A.FormSendWaitingResult>(`/admin/forms/${enc(id)}/email/send-waiting`, {}, SLOW),
  saveSignatories: async (signatories: X.StudioSignatory[]) => studioSettingsFrom(await api.put<unknown>("/admin/certificates/settings", { signatories: signatories.map((x) => ({ name: x.name, role: x.role, signatureFrom: x.signatureFrom ?? null })) } satisfies A.CertificateSettingsBody)),
  uploadSignature: async (label: string, dataUrl: string) => studioSettingsFrom(await api.post<unknown>("/admin/certificates/signatures", { label, dataUrl } satisfies A.SignatureUploadBody)),
  anyonePreview: async (body: X.AnyoneInput) => String(obj(await api.post<unknown>("/admin/certificates/anyone/preview", body)).pdfBase64 ?? ""),
  anyoneIssue: async (body: X.AnyoneInput) => anyoneResultFrom(await api.post<unknown>("/admin/certificates/anyone", body)),
  saveType: (id: string | null, body: X.CertTypeBody) => (id ? api.put<{ id: string }>(`/admin/certificates/types/${enc(id)}`, body) : api.post<{ id: string }>("/admin/certificates/types", body)),
  enableType: (id: string, enabled: boolean) => api.post<{ enabled: boolean }>(`/admin/certificates/types/${enc(id)}/enabled`, { enabled } satisfies A.CertTypeEnabledBody),
  makeDrafts: (id: string, userIds: string[]) => api.post<A.CertDraftsResult>(`/admin/certificates/types/${enc(id)}/drafts`, { userIds } satisfies A.CertDraftsBody, SLOW),
  pushPrefs: async (body: Partial<X.AdminPushPrefs>) => pushPrefsFrom(await api.put<unknown>("/admin/push-preferences", body)),
  makeKey: async (label: string) => newKeyFrom(await api.post<unknown>("/admin/system/support-keys", { label })),
  rotateKey: async (id: string) => newKeyFrom(await api.post<unknown>(`/admin/system/support-keys/${enc(id)}/rotate`, {})),
  revokeKey: (id: string) => api.post<{ revoked: true }>(`/admin/system/support-keys/${enc(id)}/revoke`, {}),
  revokeLegacyKey: () => api.post<{ revoked: true }>("/admin/system/legacy-key/revoke", {}),
};

export const STILL_AFTER_MS = 8_000;
export const STILL_WORKING = "Still working on it. This can take a few minutes, keep the app open.";

/**
 * The failure line for an admin action. A long job that ran out of time on the phone may
 * still be finishing on the server, so never "too slow, try again" (that sent emails twice).
 */
export function adminFailLine(e: unknown, tookMs: number): string {
  if (e instanceof ApiFailure && e.code === "network" && e.details.timeout === true && tookMs > STILL_AFTER_MS) {
    return "This is taking longer than usual and may still finish. Check the list in a few minutes before you try again.";
  }
  return messageOf(e);
}

/**
 * One admin action: refused for view admins, a busy flag while it runs,
 * a success buzz and line, the admin data refreshed after, and the server's
 * own words on failure.
 */
export function useAdminAction() {
  const qc = useQueryClient();
  const { role } = useAdminRole();
  const [busy, setBusy] = React.useState<string | null>(null);
  const run = React.useCallback(
    async <T,>(action: AdminAction, call: () => Promise<T>, opts: { done?: string | ((r: T) => string); tag?: string } = {}): Promise<T | undefined> =>
      guarded(role, action, async () => {
        setBusy(opts.tag ?? action);
        const started = Date.now();
        // Bulk email and issuing can take minutes: say it is still going, so nobody taps again.
        const still = setTimeout(() => toast.show(STILL_WORKING, 10_000), STILL_AFTER_MS);
        try {
          const r = await call();
          haptic.success();
          const line = typeof opts.done === "function" ? opts.done(r) : opts.done;
          if (line) toast.show(line);
          void qc.invalidateQueries({ queryKey: ["admin"] });
          return r;
        } catch (e) {
          haptic.warn();
          toast.show(adminFailLine(e, Date.now() - started));
          // Someone changed it in the meantime (for example a submission taken back): show the fresh list.
          if (e instanceof ApiFailure && e.code === "conflict") void qc.invalidateQueries({ queryKey: ["admin"] });
          return undefined;
        } finally {
          clearTimeout(still);
          setBusy(null);
        }
      }),
    [qc, role],
  );
  return { run, busy };
}

/** Pull to refresh on an admin screen: everything admin is fetched again. */
export function useRefreshAdmin() {
  const qc = useQueryClient();
  const [refreshing, setRefreshing] = React.useState(false);
  const refresh = React.useCallback(() => {
    setRefreshing(true);
    void qc.invalidateQueries({ queryKey: ["admin"] }).finally(() => setRefreshing(false));
  }, [qc]);
  return { refresh, refreshing };
}
