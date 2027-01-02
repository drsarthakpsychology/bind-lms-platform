import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { isSuperAdmin, requireAdmin } from "@/lib/auth/guards";
import { getSession } from "@/lib/auth/session";
import { byStudent, doubtKindOf, doubtQueue, doubtViewOf, keepQuery, placeIn, rowTitle } from "@/lib/admin/queue";
import { agoLabel } from "@/lib/analytics/timeline";
import { loadDoubt, loadDoubts } from "@/lib/doubts/data";
import { NumberDecision } from "@/components/profile-number/number-decision";
import { numberAskIn } from "@/lib/profile-number/store";
import { createAdminClient } from "@/lib/supabase/server";
import { AdminPage, Status, Tag, link } from "../../_v2/kit";
import { concernNotes } from "@/lib/doubts/notes";
import { ConcernTools } from "../concern-tools";
import { DoubtAnswer } from "../doubt-answer";

export const metadata: Metadata = { title: "Doubt" };
export const dynamic = "force-dynamic";

const VIEW_LABEL = { concerns: "Private concerns", open: "Waiting", all: "All doubts", wrong: "Answer looks wrong", reported: "Reported" } as const;

/**
 * One doubt or concern, answered inside the admin area. It opens from the
 * Doubts and concerns list and keeps that list's view and filters, so Next
 * and "Reply and next" walk the same rows the admin was looking at. A View
 * Admin reads the thread and moves through the queue; only a Super Admin
 * sees the reply box.
 */
export default async function AdminDoubtPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ view?: string; cohort?: string; q?: string; status?: string; kind?: string; all?: string }> }) {
  const me = await requireAdmin();
  if (!me) redirect("/dashboard");
  const session = await getSession();
  if (session.status !== "ok") redirect("/dashboard");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const sp = await searchParams;
  const view = doubtViewOf(sp.view);
  const cohort = sp.cohort && /^[0-9a-f-]{36}$/i.test(sp.cohort) ? sp.cohort : null;

  const [thread, items] = await Promise.all([
    loadDoubt(id, { userId: session.profile.id, isAdmin: true, cohortIds: [] }),
    loadDoubts({ userId: session.profile.id, isAdmin: true, cohortIds: [], cohortFilter: cohort }).catch(() => []),
  ]);
  if (!thread) notFound();
  const { list, open } = doubtQueue(items, { view, q: sp.q, status: sp.status, kind: doubtKindOf(sp.kind) });
  // The same order as the list: one student after another.
  const place = placeIn(byStudent(list).flat().map((d) => d.id), id);
  const keep = keepQuery({ view: sp.view ? view : null, cohort, q: sp.q, status: sp.status, kind: doubtKindOf(sp.kind) });
  // The same student's other waiting questions: each stands on its own and can be picked from here.
  const asker = items.find((d) => d.id === id)?.authorId;
  const others = asker ? doubtQueue(items, { view: "open" }).list.filter((d) => d.authorId === asker && d.id !== id) : [];
  const href = (x: string | null) => (x ? `/admin/doubts/${x}${keep}` : null);
  const cohortName = thread.cohortId ? (((await createAdminClient().from("cohorts").select("name").eq("id", thread.cohortId).maybeSingle()).data?.name as string | undefined) ?? "Batch") : null;
  const concern = thread.kind === "complaint";
  const [asksNumber, notes] = concern ? await Promise.all([isSuperAdmin(me) ? numberAskIn(id) : null, concernNotes(id, isSuperAdmin(me)).catch(() => null)]) : [null, null];

  return (
    <AdminPage
      width="reading"
      className="min-h-[calc(100dvh-var(--top-h)-var(--nav-h,0px))]"
      back={{ href: `/admin/doubts${keep}`, label: VIEW_LABEL[view] }}
      title={thread.title}
      lead={
        <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
          {concern ? <Tag tone="alert">Private concern</Tag> : null}
          <span>
            {thread.author}
            {cohortName ? ` · ${cohortName}` : ""} · {agoLabel(thread.createdAt)}
          </span>
          <Status tone={thread.status === "solved" ? "ok" : thread.replies.length ? "quiet" : "warn"}>{thread.closed ? "Closed" : thread.status === "solved" ? "Solved" : thread.status === "hidden" ? "Hidden" : thread.replies.length ? "Open" : "No answer yet"}</Status>
        </span>
      }
      actions={
        <Link href={`/doubts/${id}`} className={link}>
          Open on the doubts board
        </Link>
      }
    >
      {asksNumber ? <NumberDecision doubtId={id} name={thread.author.split(/\s+/)[0] || "them"} /> : null}
      <DoubtAnswer
        key={id}
        id={id}
        viewerId={me.id}
        body={thread.body}
        topic={thread.topic}
        place={thread.place}
        concern={concern}
        replies={thread.replies.map((r) => ({ id: r.id, author: r.author, body: r.body, when: agoLabel(r.createdAt), solution: r.isSolution }))}
        canWrite={isSuperAdmin(me)}
        listHref={`/admin/doubts${keep}`}
        tools={concern ? <ConcernTools key={id} id={id} viewerId={me.id} notes={notes?.ready ? { ...notes, notes: notes.notes.map((n) => ({ ...n, when: agoLabel(n.createdAt) })) } : null} canClose={isSuperAdmin(me) && thread.status === "open" && !asksNumber} listHref={`/admin/doubts${keep}`} /> : undefined}
        all={sp.all === "1"}
        others={byStudent(others).flat().map((d) => ({ id: d.id, canJoin: !concern && d.kind === "doubt", title: rowTitle(d), when: agoLabel(d.waitingSince ?? d.createdAt), href: href(d.id)! }))}
        author={thread.author}
        prevHref={href(place.prevId)}
        nextHref={href(place.nextId)}
        position={place.index + 1}
        total={place.total}
        left={view === "open" ? undefined : open ? `${open} with no answer` : undefined}
      />
    </AdminPage>
  );
}
