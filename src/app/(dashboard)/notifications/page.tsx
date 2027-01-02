import { cache, Suspense } from "react";
import Link from "next/link";
import { Award, Bell, ShieldAlert, ShieldCheck } from "lucide-react";
import { getSession } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { formatRelativeTime } from "@/lib/format";
import { MobilePage } from "@/components/mobile/mobile-page";
import { PageHeader } from "@/components/design-system/page-header";
import { MobileSection } from "@/components/mobile/mobile-section";
import { MobileListItem } from "@/components/mobile/mobile-list-item";
import { EmptyState } from "@/components/design-system/empty-state";
import { cn } from "@/lib/utils";
import { markAllNotificationsRead } from "./actions";
import { leaveWithoutSession } from "@/lib/auth/session-redirect";
import { uiV2Role } from "@/lib/ui/v2-server";
import { NotificationsListV2, NotificationsUnreadRow, NotificationsV2Bones, NotificationsV2Frame, type NoteRow } from "./notifications-v2";
import { reportTitle } from "./report-title";
import { isAdminLike } from "@/lib/auth/guards";
import { clinicDb } from "@/lib/clinic/db";
import { adminSight } from "@/lib/people/sight";
import { doneRecords } from "@/lib/today/done";
import { aboutOf, noticeRecords, type NoticeRow } from "@/lib/today/record";
import { EmptyLine, fieldClass, PageFrame, textButton } from "@/components/ds";
import { RecordList } from "./record-view";
import { dayTitle } from "./record-words";

/**
 * /notifications: persisted achievement and
 * certificate notifications (unread state + mark-as-read).
 */

/**
 * The two reads (own notifications, open reports for an admin), at the same time. Cached per request so the
 * streamed parts of the page share one load.
 */
const loadFeed = cache(async (userId: string, role: string) => {
  const supabase = await createClient();
  const isAdmin = role === "admin";
  const [notesRes, reportsQuery] = await Promise.all([
    // Persisted achievement + certificate notifications (own, latest first).
    supabase.from("notifications").select("id, type, title, body, href, read_at, created_at").eq("user_id", userId).order("created_at", { ascending: false }).limit(30),
    isAdmin ? supabase.from("wall_reports").select("*").eq("status", "open").not("doubt_id", "is", null).order("created_at", { ascending: false }).limit(20) : Promise.resolve(null),
  ]);
  const notes = notesRes.data;
  const unread = (notes ?? []).filter((n) => !n.read_at).length;
  const reports = reportsQuery?.data ?? [];
  return { notes, unread, reports };
});

/** New design: one list, newest first (the same rows, not grouped by kind). */
async function NotesListData({ userId, role }: { userId: string; role: string }) {
  const { notes, unread, reports } = await loadFeed(userId, role);
  // For an admin: what each is about and how that stands now. The list never fails because of it.
  const records = (role === "admin" || role === "view_admin") && notes?.length ? await noticeRecords(clinicDb(), { id: userId, role }, notes as NoticeRow[]).catch(() => null) : null;
  const standing = (id: string): Partial<NoteRow> => {
    const mine = records?.get(id);
    if (!mine?.length) return {};
    const about = aboutOf(mine);
    const [one, second] = mine;
    const answer = role === "admin" && one && !second && one.state === "waiting" && /^(leave|range|online):/.test(one.key) ? { key: one.key, name: one.who?.name ?? null } : null;
    const word = one && !second ? (one.state === "waiting" ? null : one.word) : mine.every((r) => r.state !== "waiting") ? "Done" : null;
    return { ...(about.title ? { title: about.title, body: about.sub } : {}), word, answer };
  };
    const rows: (NoteRow & { at: string })[] = [
      ...(notes ?? []).map((n) => ({
        key: `n${n.id}`,
        href: (n.href as string | null) ?? `/notifications/${n.id}`,
        from: n.type === "badge" ? "Badge" : n.type === "certificate" ? "Certificate" : "VIBHA team",
        title: String(n.title),
        body: n.body as string | null,
        when: formatRelativeTime(n.created_at),
        unread: !n.read_at,
        at: String(n.created_at),
        ...standing(String(n.id)),
      })),
      ...reports.map((r) => ({
        key: `w${r.id}`,
        href: "/admin/doubts?view=reported",
        from: "Report to review",
        title: reportTitle(r),
        body: (r.reason as string | null) ?? "No reason given",
        when: formatRelativeTime(r.created_at),
        unread: false,
        at: String(r.created_at),
      })),
    ].sort((a, b) => b.at.localeCompare(a.at));
  for (const r of rows) r.group = dayTitle(r.at);
  return (
    <>
      <NotificationsUnreadRow unread={unread} markAll={markAllNotificationsRead} />
      <NotificationsListV2 rows={rows} />
    </>
  );
}

/** Done: what was decided in the last 30 days and by whom, found by a name. */
async function DoneData({ userId, role, q }: { userId: string; role: string; q: string }) {
  const sight = await adminSight();
  const all = await doneRecords(clinicDb(), { id: userId, role }, (u) => !sight.hiddenPeople.has(u));
  const find = q.trim().toLowerCase();
  const rows = find ? all.filter((r) => [r.who?.name, r.who?.roll, r.title].some((x) => x?.toLowerCase().includes(find))) : all;
  return (
    <>
      {all.length > 6 ? (
        <form action="/notifications" role="search">
          <input type="hidden" name="done" value="1" />
          <input type="search" name="q" defaultValue={q} placeholder="Name or roll number" aria-label="Find by name or roll number" className={fieldClass} />
        </form>
      ) : null}
      {rows.length ? <RecordList records={rows} grouped label="Done" /> : <EmptyLine title={find ? `Nothing for “${q.trim()}”` : "Nothing decided yet"}>{find ? "Try a part of the name." : "What you decide stands here for 30 days."}</EmptyLine>}
    </>
  );
}

export default async function NotificationsPage({ searchParams }: { searchParams?: Promise<{ done?: string; q?: string }> } = {}) {
  const session = await getSession();
  if (session.status !== "ok") return leaveWithoutSession(session);

  const { id: userId, role } = session.profile;

  const asked = (await searchParams) ?? {};
  if (isAdminLike(session.profile) && asked.done)
    return (
      <PageFrame title="Done" back={{ href: "/notifications", label: "Notifications" }}>
        <Suspense fallback={<NotificationsV2Bones />}>
          <DoneData userId={userId} role={role} q={typeof asked.q === "string" ? asked.q : ""} />
        </Suspense>
      </PageFrame>
    );

  if (await uiV2Role(role)) {
    // The title shows at once; the unread line, Mark all read and the list stream in under it.
    return (
      <NotificationsV2Frame
        actions={
          isAdminLike(session.profile) ? (
            <Link href="/notifications?done=1" className={textButton}>
              Done
            </Link>
          ) : undefined
        }
      >
        <Suspense fallback={<NotificationsV2Bones />}>
          <NotesListData userId={userId} role={role} />
        </Suspense>
      </NotificationsV2Frame>
    );
  }

  const { notes, unread, reports } = await loadFeed(userId, role);

  // Messages from the VIBHA team (and nudges) vs achievements.
  const messages = (notes ?? []).filter((n) => n.type === "message" || n.type === "nudge");
  const achievements = (notes ?? []).filter((n) => n.type === "badge" || n.type === "certificate");
  const newMessages = messages.filter((n) => !n.read_at).length;
  const newAchievements = achievements.filter((n) => !n.read_at).length;
  const hasNotes = (notes ?? []).length > 0;
  const hasAdmin = reports.length > 0;


  return (
    <MobilePage inset={false}>
      <PageHeader
        title="Notifications"
        className="flex-row items-center justify-between pb-0"
        actions={
          unread > 0 ? (
            <form action={markAllNotificationsRead}>
              <button type="submit" className="inline-flex min-h-10 items-center whitespace-nowrap rounded-md border-2 border-foreground bg-card px-3 text-sm font-semibold active:translate-y-px pointer-coarse:min-h-11">
                Mark all read
              </button>
            </form>
          ) : undefined
        }
      />
      <div className="flex flex-col gap-6 pt-4">
        {!hasNotes && !hasAdmin ? (
          <EmptyState
            icon={<Bell className="size-5" aria-hidden />}
            title="Nothing needs your attention"
            description="Messages from the VIBHA team, and achievements you earn appear here."
          />
        ) : (
          <>
            {messages.length ? (
              <MobileSection title="From the VIBHA team" description={newMessages ? `${newMessages} new` : "Open"}>
                {messages.map((n) => (
                  <MobileListItem
                    key={n.id}
                    href={n.href}
                    leading={<Bell className="size-4 text-foreground" aria-hidden />}
                    title={
                      n.read_at ? (
                        n.title
                      ) : (
                        <>
                          <span aria-hidden>● </span>
                          <span className="sr-only">New: </span>
                          {n.title}
                        </>
                      )
                    }
                    subtitle={n.body}
                    trailing={
                      <span className={cn("text-caption", n.read_at ? "text-muted-foreground" : "font-bold text-foreground")}>
                        {formatRelativeTime(n.created_at)}
                      </span>
                    }
                  />
                ))}
              </MobileSection>
            ) : null}

            {achievements.length ? (
              <MobileSection title="Achievements" description={newAchievements ? `${newAchievements} new` : "Your earned credentials"}>
                {achievements.map((n) => (
                  <MobileListItem
                    key={n.id}
                    href={n.href}
                    leading={n.type === "badge" ? <Award className="size-4 text-foreground" aria-hidden /> : <ShieldCheck className="size-4 text-foreground" aria-hidden />}
                    title={
                      n.read_at ? (
                        n.title
                      ) : (
                        <>
                          <span aria-hidden>● </span>
                          <span className="sr-only">New: </span>
                          {n.title}
                        </>
                      )
                    }
                    subtitle={n.body}
                    trailing={
                      <span className={cn("text-caption", n.read_at ? "text-muted-foreground" : "font-bold text-foreground")}>
                        {formatRelativeTime(n.created_at)}
                      </span>
                    }
                  />
                ))}
              </MobileSection>
            ) : null}

            {hasAdmin ? (
              <MobileSection title="Reports to review" description="Items flagged by the cohort.">
                {reports!.map((r) => (
                  <MobileListItem
                    key={r.id}
                    href="/admin/doubts?view=reported"
                    leading={<ShieldAlert className={cn("size-4 text-foreground")} aria-hidden />}
                    title={reportTitle(r)}
                    subtitle={r.reason ?? "No reason given"}
                    trailing={<span className="text-caption text-muted-foreground">{formatRelativeTime(r.created_at)}</span>}
                  />
                ))}
              </MobileSection>
            ) : null}
          </>
        )}
      </div>
    </MobilePage>
  );
}
