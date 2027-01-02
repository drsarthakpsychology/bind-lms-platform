import Link from "next/link";
import { notFound } from "next/navigation";
import { Bell, X } from "lucide-react";
import { getSession } from "@/lib/auth/session";
import { isAdminLike, isSuperAdmin } from "@/lib/auth/guards";
import { clinicDb } from "@/lib/clinic/db";
import { aboutOf, noticeRecords, type NoticeRow } from "@/lib/today/record";
import { PageFrame } from "@/components/ds";
import { openNotification } from "@/lib/notify/read";
import { formatRelativeTime } from "@/lib/format";
import { RefreshShell } from "@/components/navigation/refresh-shell";
import { leaveWithoutSession } from "@/lib/auth/session-redirect";
import { uiV2Role } from "@/lib/ui/v2-server";
import { NotificationDetailV2 } from "../notifications-v2";
import { RecordList, RecordPageView } from "../record-view";

export const dynamic = "force-dynamic";

/**
 * One notification, opened full screen. Opening marks it read; Close goes
 * back to the list. Only the owner can open it (checked here, not by URL).
 */
export default async function NotificationPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams?: Promise<{ no?: string }> }) {
  const session = await getSession();
  if (session.status !== "ok") return leaveWithoutSession(session);
  const { id } = await params;
  // (src/lib/notify/read.ts, shared with the mobile app.)
  const opened = await openNotification(session.profile, id);
  if (!opened) notFound();
  const { row: n, justRead, from } = opened;
  // An admin answers a doubt in the admin area, not on the board students see.
  const html = isAdminLike(session.profile) ? opened.html.replace(/href="\/doubts\/([0-9a-f-]{36})"/gi, 'href="/admin/doubts/$1"') : opened.html;

  // What it is about, as it stands now: answered long ago or still open, never an empty page.
  const me = session.profile;
  const mine = isAdminLike(me) && n.user_id === me.id;
  const records = mine ? (await noticeRecords(clinicDb(), me, [n as unknown as NoticeRow]).catch(() => null))?.get(id) : undefined;
  const back = { href: "/notifications", label: "Notifications" };
  if (records?.length === 1)
    return (
      <>
        <RefreshShell when={justRead} />
        <RecordPageView r={records[0]} canWrite={isSuperAdmin(me)} no={(await searchParams)?.no === "1"} back={back} />
      </>
    );
  if (records?.length)
    return (
      <PageFrame title={aboutOf(records).title ?? String(n.title)} back={back}>
        <RefreshShell when={justRead} />
        <RecordList records={records} label="What this is about" />
      </PageFrame>
    );

  if (records || (await uiV2Role(session.profile.role))) {
    return (
      <>
        <RefreshShell when={justRead} />
        <NotificationDetailV2 from={from} when={formatRelativeTime(String(n.created_at))} title={String(n.title)} html={records ? html.replace(/<p>\s*<a [^>]*>[^<]*<\/a>\s*<\/p>/g, "") : html}>
          {records ? <p className="type-body text-muted-foreground">This is not here any more. Nothing is left to do.</p> : null}
        </NotificationDetailV2>
      </>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      {/* The bell count is in the layout: redraw it now this one is read. */}
      <RefreshShell when={justRead} />
      <article className="rounded-2xl border-2 border-foreground bg-card p-5 hard-shadow-sm sm:p-7">
        <header className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full border-2 border-foreground bg-primary text-primary-foreground">
            <Bell className="size-5" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-caption text-muted-foreground">{from} · {formatRelativeTime(String(n.created_at))}</p>
            <h1 className="text-h2 font-bold break-words">{String(n.title)}</h1>
          </div>
          <Link href="/notifications" aria-label="Close" className="grid size-10 shrink-0 place-items-center rounded-full border-2 border-foreground bg-background hover:bg-accent">
            <X className="size-5" aria-hidden />
          </Link>
        </header>
        <div
          className="mt-5 text-base leading-relaxed break-words [&_a]:font-bold [&_a]:text-link [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-foreground [&_blockquote]:pl-3 [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-bold [&_h3]:font-bold [&_hr]:my-4 [&_hr]:border-t-2 [&_hr]:border-foreground [&_li]:mb-1 [&_ol]:mb-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mb-3 [&_ul]:mb-3 [&_ul]:list-disc [&_ul]:pl-6"
          dangerouslySetInnerHTML={{ __html: html }}
        />
        <footer className="mt-6 flex justify-end">
          <Link href="/notifications" className="inline-flex h-11 items-center rounded-full border-2 border-foreground bg-primary px-5 text-sm font-bold text-primary-foreground">
            Close
          </Link>
        </footer>
      </article>
    </div>
  );
}
