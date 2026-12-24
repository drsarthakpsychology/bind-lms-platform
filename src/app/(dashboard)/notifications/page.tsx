import { cache, Suspense } from "react";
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
  return (
    <>
      <NotificationsUnreadRow unread={unread} markAll={markAllNotificationsRead} />
      <NotificationsListV2 rows={rows} />
    </>
  );
}

export default async function NotificationsPage() {
  const session = await getSession();
  if (session.status !== "ok") return leaveWithoutSession(session);

  const { id: userId, role } = session.profile;

  if (await uiV2Role(role)) {
    // The title shows at once; the unread line, Mark all read and the list stream in under it.
    return (
      <NotificationsV2Frame>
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
              <MobileSection title="From the VIBHA team" description={newMessages ? `${newMessages} new` : "Tap to open"}>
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
