import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { isSuperAdmin, requireAdmin } from "@/lib/auth/guards";
import { loadFacts, saveFactAction, undoFactAction } from "@/lib/site-facts/actions";
import { AdminPage, LoadError, Notice, RowLink, Rows } from "../_v2/kit";
import { FactsDesk } from "./facts-desk";

export const metadata: Metadata = { title: "Your website" };
export const dynamic = "force-dynamic";

/** The facts visitors read on the public website, each with its line, who changed it, and Undo. */
export default async function AdminWebsitePage() {
  const me = await requireAdmin();
  if (!me) redirect("/dashboard");
  const res = await loadFacts();
  return (
    <AdminPage title="Your website" lead={res.ok ? (res.data.places ?? "") : ""} width="default">
      {res.ok && !res.data.ready ? <Notice>You can look, but not change anything yet. It needs the database update 2026_12_27_website_facts.sql.</Notice> : null}
      {res.ok ? <FactsDesk data={res.data} actions={{ save: saveFactAction, undo: undoFactAction }} /> : <LoadError what="the website's facts" href="/admin/website" />}
      <Rows label="More about the website">
        {isSuperAdmin(me) ? <RowLink href="/admin/website/photos" title="Photos" meta="Send the pictures, and hide a picture or a person" /> : null}
        <RowLink href="/admin/website/words" title="Students' own words" meta="Read what they wrote, and choose what the website shows" />
      </Rows>
    </AdminPage>
  );
}
