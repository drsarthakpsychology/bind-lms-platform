import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Eye, PlayCircle } from "lucide-react";
import { requireAdmin } from "@/lib/auth/guards";
import { loadRoster, type RosterRow } from "@/lib/people/roster-data";
import { loadLive, istDayStart } from "@/lib/analytics/live";
import { createAdminClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/design-system/page-header";
import { loadThisWeek } from "@/lib/people/this-week";
import { ThisWeekView } from "../_v2/this-week";
import { AutoRefresh } from "@/components/admin/auto-refresh";
import { cn } from "@/lib/utils";
import { readFlags } from "@/lib/flags";
import { uiV2For } from "@/lib/ui/v2";
import { ActivityPageV2, LiveV2 } from "../_v2/activity";
import { allRows } from "@/lib/db/all-rows";

export const metadata: Metadata = { title: "Activity" };
export const dynamic = "force-dynamic";

const VIEWS = [
  { id: "live", label: "Live now" },
  { id: "week", label: "This week" },
] as const;
type View = (typeof VIEWS)[number]["id"];

const time = (iso: string) => new Date(iso).toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" });

/**
 * Activity: what STUDENTS are doing (2026-11 redesign). Live now (who is on,
 * who is watching which lecture, from the real heartbeat and player
 * pings, refreshed every 30 s), and how the week went. Each student opens their timeline.
 */
export default async function ActivityPage({ searchParams }: { searchParams: Promise<{ view?: string; back?: string }> }) {
  const me = await requireAdmin();
  if (!me) redirect("/dashboard");
  const v2 = uiV2For(await readFlags(), me.role);
  const sp = await searchParams;
  // Who is behind is now one list, with the reasons.
  if (sp.view === "behind") redirect("/admin/pulse");
  // The old comparison and the list of every student are now one page about the week.
  if (sp.view === "cohorts" || sp.view === "everyone") redirect("/admin/activity?view=week");
  const view: View = (VIEWS.map((v) => v.id) as string[]).includes(sp.view ?? "") ? (sp.view as View) : "live";
  const { rows } = await loadRoster();
  const byId = new Map(rows.map((r) => [r.id, r]));

  if (v2) {
    return (
      <ActivityPageV2 views={VIEWS} view={view}>
        {view === "live" ? <LiveView v2 rows={rows} byId={byId} /> : null}
        {view === "week" ? <ThisWeekView data={await loadThisWeek(Number(sp.back ?? 0))} /> : null}
      </ActivityPageV2>
    );
  }

  const tabs = (
    <nav aria-label="Activity views" className="flex gap-1 overflow-x-auto rounded-2xl border-2 border-foreground bg-card p-1 [scrollbar-width:none]">
      {VIEWS.map((v) => (
        <Link
          key={v.id}
          href={`/admin/activity?view=${v.id}`}
          aria-current={view === v.id ? "page" : undefined}
          className={cn("flex h-10 shrink-0 items-center rounded-xl px-4 text-sm font-bold", view === v.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground")}
        >
          {v.label}
        </Link>
      ))}
    </nav>
  );

  return (
    <div className="min-w-0 space-y-6">
      <PageHeader title="Student activity" description="What students are doing on VIBHA. Only real signals: the page heartbeat and the lecture player." />
      {tabs}
      {view === "live" ? <LiveView rows={rows} byId={byId} /> : null}
      {view === "week" ? <ThisWeekView data={await loadThisWeek(Number(sp.back ?? 0))} /> : null}
    </div>
  );
}

function Num({ v, l, href }: { v: React.ReactNode; l: string; href?: string }) {
  const body = (
    <>
      <p className="text-3xl font-black tabular-nums">{v}</p>
      <p className="text-caption text-muted-foreground">{l}</p>
    </>
  );
  return href ? (
    <Link href={href} className="rounded-2xl border-2 border-foreground bg-card p-4 transition-transform hover:-translate-y-0.5">{body}</Link>
  ) : (
    <div className="rounded-2xl border-2 border-foreground bg-card p-4">{body}</div>
  );
}

async function LiveView({ rows, byId, v2 }: { rows: RosterRow[]; byId: Map<string, RosterRow>; v2?: boolean }) {
  const live = (await loadLive()).filter((l) => byId.has(l.userId));
  const watching = live.filter((l) => l.watching);
  const dayStart = istDayStart();
  const today = rows.filter((r) => r.lastSeen && r.lastSeen >= dayStart).length;
  const admin = createAdminClient();
  const { data: doneToday } = await allRows(() => admin.from("progress").select("user_id").eq("is_completed", true).gte("updated_at", dayStart).order("user_id").order("lesson_id"));
  // The same rule as Students who need help, which is where the list is.
  const quiet = rows.filter((r) => r.flags.includes("quiet")).length;
  const neverIn = rows.filter((r) => r.account !== "active" && r.account !== "locked").length;

  if (v2) {
    return (
      <LiveV2
        refresh={<AutoRefresh seconds={30} />}
        neverIn={neverIn}
        figures={[
          { value: live.length, label: "on VIBHA right now" },
          { value: watching.length, label: "watching a lecture now" },
          { value: today, label: "came in today" },
          { value: (doneToday ?? []).filter((d) => byId.has(d.user_id as string)).length, label: "lectures finished today" },
          { value: quiet, label: "not opened for 7 days", href: "/admin/pulse" },
        ]}
        people={live.map((l) => {
          const r = byId.get(l.userId)!;
          return { id: r.id, name: r.name, meta: `${r.roll ?? r.email}${r.cohorts.length ? ` · ${r.cohorts.map((c) => c.name).join(", ")}` : ""}`, where: l.where, watching: l.watching, since: time(l.since) };
        })}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end"><AutoRefresh seconds={30} /></div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Num v={live.length} l="on VIBHA right now" />
        <Num v={watching.length} l="watching a lecture now" />
        <Num v={today} l="came in today" />
        <Num v={(doneToday ?? []).filter((d) => byId.has(d.user_id as string)).length} l="lectures finished today" />
        <Num v={quiet} l="not opened for 7 days" href="/admin/students?filter=attention" />
      </div>
      {neverIn ? (
        <p className="rounded-2xl border-2 border-foreground/15 bg-card p-3 text-sm">
          <b>{neverIn}</b> student{neverIn === 1 ? " has" : "s have"} never signed in. <Link href="/admin/students/logins" className="font-bold text-link underline">Send login links</Link>
        </p>
      ) : null}
      <section className="rounded-2xl border-2 border-foreground bg-card">
        <h2 className="flex items-center gap-2 border-b-2 border-foreground/10 px-4 py-3 font-bold"><Eye className="size-4" aria-hidden /> On VIBHA right now</h2>
        {live.length ? (
          <ul className="divide-y-2 divide-foreground/10">
            {live.map((l) => {
              const r = byId.get(l.userId)!;
              return (
                <li key={l.userId} className="flex items-center gap-3 px-4 py-3">
                  <span className={cn("size-2.5 shrink-0 rounded-full", l.watching ? "bg-status-success-fg" : "bg-link")} aria-hidden />
                  <span className="min-w-0 flex-1">
                    <Link href={`/admin/students/${r.id}?tab=activity`} className="block truncate text-sm font-bold hover:underline">{r.name}</Link>
                    <span className="block truncate text-caption text-muted-foreground">{r.roll ?? r.email}{r.cohorts.length ? ` · ${r.cohorts.map((c) => c.name).join(", ")}` : ""}</span>
                  </span>
                  <span className="min-w-0 max-w-[45%] text-right text-sm">
                    <span className={cn("flex items-center justify-end gap-1 truncate font-semibold", l.watching && "text-status-success-fg")}>
                      {l.watching ? <PlayCircle className="size-4 shrink-0" aria-hidden /> : null}
                      <span className="truncate">{l.where || "On VIBHA"}</span>
                    </span>
                    <span className="block text-caption text-muted-foreground">since {time(l.since)}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="p-5 text-sm text-muted-foreground">Nobody is on right now.</p>
        )}
      </section>
    </div>
  );
}
