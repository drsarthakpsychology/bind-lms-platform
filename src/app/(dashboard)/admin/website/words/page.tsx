import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { requireAdmin } from "@/lib/auth/guards";
import { FRONT_LIVE } from "@/lib/front/live";
import { decideWordsAction, loadWords, setAskingAction } from "@/lib/site-facts/actions";
import { AdminPage, LoadError, Notice } from "../../_v2/kit";
import { WordsDesk } from "./words-desk";

export const metadata: Metadata = { title: "Students' own words" };
export const dynamic = "force-dynamic";

/** What students wrote about VIBHA. The website shows it only after the student's yes and the admin's yes. */
export default async function AdminStudentWordsPage() {
  if (!(await requireAdmin())) redirect("/dashboard");
  const res = await loadWords();
  return (
    <AdminPage title="Students' own words" lead={FRONT_LIVE ? "Shown on the homepage, each answer under its question." : "Shown on the new homepage, which visitors do not see until the new website is switched on."} back={{ href: "/admin/website", label: "Your website" }} width="default">
      {!res.ok ? <LoadError what="the words" href="/admin/website/words" /> : !res.data.ready ? <Notice>Not switched on yet. It needs the database update 2026_12_27_website_facts.sql.</Notice> : <WordsDesk data={res.data} actions={{ ask: setAskingAction, decide: decideWordsAction }} />}
    </AdminPage>
  );
}
