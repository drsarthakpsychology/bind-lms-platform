import { useQuery, useQueryClient } from "@tanstack/react-query";
import * as React from "react";

import { keepWhileTyping } from "@/api/choice";
import type * as W from "@/api/contract";
import { messageOf } from "@/api/errors";
import { arr, bool, obj, str, strOr } from "@/admin/safe";
import { api } from "@/auth";
import { toast } from "@/lib/toast";
import { haptic } from "@/lib/haptics";
import { clinicKeys, cohortStore } from "./api";

/**
 * My team (teammates, shared numbers, lead updates) and the admin's Team
 * updates. The server decides who sees what; this only reads and draws.
 */

const enc = encodeURIComponent;

const readReply = (v: unknown): W.ClinicTeamReply => {
  const r = obj(v);
  return {
    id: str(r.id),
    authorName: strOr(r.authorName),
    from: r.from === "lead" || r.from === "admin" ? r.from : "member",
    memberId: strOr(r.memberId),
    memberName: strOr(r.memberName),
    mine: bool(r.mine),
    text: str(r.text),
    at: str(r.at),
    removed: bool(r.removed),
  };
};

export function readUpdate(v: unknown): W.ClinicTeamUpdate {
  const u = obj(v);
  return {
    id: str(u.id),
    teamId: strOr(u.teamId),
    teamName: str(u.teamName, "Team"),
    authorName: strOr(u.authorName),
    text: str(u.text),
    at: str(u.at),
    edited: bool(u.edited),
    canEdit: bool(u.canEdit),
    canDelete: bool(u.canDelete),
    removed: bool(u.removed),
    replies: arr<unknown>(u.replies).map(readReply),
  };
}

export function readTeamPage(v: unknown): W.ClinicTeamPage {
  const d = obj(v);
  const t = d.team ? obj(d.team) : null;
  return {
    v: 1,
    ready: bool(d.ready),
    updatesReady: bool(d.updatesReady),
    cohortId: strOr(d.cohortId),
    team: t && str(t.id) ? { id: str(t.id), name: str(t.name, "Team"), batch: t.batch === "evening" ? "evening" : "morning", time: str(t.time) } : null,
    members: arr<unknown>(d.members).map((x) => {
      const m = obj(x);
      return { userId: str(m.userId), name: strOr(m.name), lead: bool(m.lead), me: bool(m.me), phone: strOr(m.phone), ...(m.number === "waiting" || m.number === "older" || m.number === "hidden" ? { number: m.number as W.ClinicTeamMate["number"] } : {}) };
    }),
    share: typeof d.share === "boolean" ? d.share : null,
    hasNumber: bool(d.hasNumber),
    canPost: bool(d.canPost),
    updates: arr<unknown>(d.updates).map(readUpdate),
  };
}

export function readAdminUpdates(v: unknown): W.ClinicTeamUpdatesAdmin {
  const d = obj(v);
  return {
    v: 1,
    ready: bool(d.ready),
    teams: arr<unknown>(d.teams).map((x) => {
      const t = obj(x);
      return { id: str(t.id), name: str(t.name, "Team"), cohortName: str(t.cohortName) };
    }),
    updates: arr<unknown>(d.updates).map(readUpdate),
  };
}

/** In place of Call and WhatsApp, when there is no number to call. */
export const NO_NUMBER = { waiting: "Has not opened the app yet", older: "Has an older app", hidden: "Ask Kavya" } as const;

export const teamPageKey = [...clinicKeys.all, "team-page"] as const;

export const useTeamPage = () => useQuery({ queryKey: teamPageKey, queryFn: async () => readTeamPage(await api.get<unknown>("/clinic/team")) });

export function useAdminTeamUpdates(team: string, q: string) {
  const cohort = cohortStore.use((s) => s.id);
  const queryKey = ["admin", "clinic", "team-updates", cohort ?? "", team, q];
  return useQuery({
    queryKey,
    queryFn: async () => readAdminUpdates(await api.get<unknown>("/clinic/admin/team-updates", { query: { cohort: cohort ?? undefined, team: team || undefined, q: q || undefined } })),
    placeholderData: keepWhileTyping(queryKey, (key) => key.slice(0, -1)),
  });
}

/** Each answers the whole page again. */
export const teamPageCalls = {
  post: async (text: string) => readTeamPage(await api.post<unknown>("/clinic/team/updates", { text } satisfies W.ClinicTeamPostBody)),
  edit: async (id: string, text: string) => readTeamPage(await api.patch<unknown>(`/clinic/team/updates/${enc(id)}`, { text } satisfies W.ClinicTeamPostBody)),
  remove: async (id: string) => readTeamPage(await api.del<unknown>(`/clinic/team/updates/${enc(id)}`)),
  reply: async (id: string, body: W.ClinicTeamReplyBody) => readTeamPage(await api.post<unknown>(`/clinic/team/updates/${enc(id)}/replies`, body)),
};

export const adminUpdateCalls = {
  reply: (id: string, body: W.ClinicTeamReplyBody) => api.post<unknown>(`/clinic/admin/team-updates/${enc(id)}/replies`, body),
  remove: (kind: "update" | "reply", id: string) => api.del<unknown>(kind === "update" ? `/clinic/admin/team-updates/${enc(id)}` : `/clinic/admin/team-updates/replies/${enc(id)}`),
};

/** One action at a time; a second tap is ignored; a failure is one plain toast. */
export function useTeamAction() {
  const qc = useQueryClient();
  const lock = React.useRef(false);
  const [busy, setBusy] = React.useState(false);
  const run = async (fn: () => Promise<unknown>, done: string): Promise<boolean> => {
    if (lock.current) return false;
    lock.current = true;
    setBusy(true);
    try {
      const out = await fn();
      // A student's write answers the new page: show it at once.
      if (out && typeof out === "object" && "members" in out) qc.setQueryData(teamPageKey, out);
      else void qc.invalidateQueries({ queryKey: ["admin", "clinic", "team-updates"] });
      haptic.success();
      toast.show(done);
      return true;
    } catch (e) {
      haptic.warn();
      toast.show(messageOf(e));
      return false;
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  return { busy, run };
}

/** "23 Dec, 11:05 am" in India. */
export function whenLine(at: string): string {
  const ms = Date.parse(at);
  if (!Number.isFinite(ms)) return "";
  const d = new Date(ms + 330 * 60_000);
  const h = d.getUTCHours();
  return `${d.getUTCDate()} ${"Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ")[d.getUTCMonth()]}, ${h % 12 || 12}:${String(d.getUTCMinutes()).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
}
