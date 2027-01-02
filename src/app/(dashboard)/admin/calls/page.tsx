import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { requireAdmin } from "@/lib/auth/guards";
import { decideCall, loadAdminCalls, saveCallSetup } from "@/lib/calls/actions";
import { AdminPage, LoadError, Notice } from "../_v2/kit";
import { CallsDesk } from "./calls-desk";

export const metadata: Metadata = { title: "Calls" };
export const dynamic = "force-dynamic";

/** Calls students booked, how each went, and when the admin takes calls. */
export default async function AdminCallsPage({ searchParams }: { searchParams: Promise<{ call?: string }> }) {
  if (!(await requireAdmin())) redirect("/dashboard");
  const [res, { call }] = await Promise.all([loadAdminCalls(), searchParams]);
  return (
    <AdminPage title="Calls" width="default">
      {!res.ok ? <LoadError what="the calls" href="/admin/calls" /> : !res.data.ready ? <Notice>Not switched on yet. It needs the database update 2026_12_25_calls.sql.</Notice> : <CallsDesk data={res.data} first={call} actions={{ decide: decideCall, save: saveCallSetup }} />}
    </AdminPage>
  );
}
