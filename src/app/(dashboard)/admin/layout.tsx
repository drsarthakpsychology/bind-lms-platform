import { leaveWithoutSession } from "@/lib/auth/session-redirect";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { opportunisticDoubtFollowups } from "@/app/api/cron/doubt-followup/followup";
import { getSession } from "@/lib/auth/session";
import { AdminSectionTabs } from "@/components/navigation/admin-section-tabs";
import { readFlags } from "@/lib/flags";
import { blocksFor } from "@/lib/ui/look";
import { uiV2For } from "@/lib/ui/v2";
import { AdminV2Provider } from "./_v2/v2-context";
import { AdminSearchBar } from "./_v2/admin-search-bar";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // The (dashboard) layout above this already handled unauthenticated /
  // expired / session_replaced cases, so by the time we're here session
  // is either "ok" or the redirect already happened. Still re-check status
  // defensively rather than assuming.
  const session = await getSession();

  if (session.status !== "ok") return leaveWithoutSession(session);

  if (session.profile.role !== "admin" && session.profile.role !== "view_admin") {
    redirect("/dashboard");
  }

  // Doubt answered → notice / 48 h email: a cheap catch-up after the page is
  // sent (throttled to once per 15 min per server; the daily cron does the rest).
  after(opportunisticDoubtFollowups);

  // Navigation lives in the app sidebar (admin nav items); this layout only
  // owns the server-side role guard and a consistent content container.
  // The loading and error screens below read the ui_v2 switch from here.
  const flags = await readFlags().catch(() => null);
  const v2 = uiV2For(flags, session.profile.role);
  return (
    <div className="w-full">
      {/* Phones: the search box sits at the top of every admin page (wider screens have it in the top bar). */}
      <AdminSearchBar className="mb-[var(--ds-4)] md:hidden" />
      <AdminSectionTabs v2={v2} viewOnly={session.profile.role === "view_admin"} blocks={blocksFor(flags, session.profile.role)} />
      <AdminV2Provider value={v2}>{children}</AdminV2Provider>
    </div>
  );
}
