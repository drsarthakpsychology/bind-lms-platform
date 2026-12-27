import type { Metadata } from "next";

import { GetHelp } from "@/components/calls/get-help";
import { PageFrame } from "@/components/ds";
import { getSession } from "@/lib/auth/session";
import { bookMyCall, cancelMyCall, loadMyCalls } from "@/lib/calls/actions";
import { HELP_WORDS } from "@/lib/calls/words";
import { localDate } from "@/lib/clinic/time";
import { nowMs } from "@/lib/crm/stages";
import { askDoubt } from "../doubts/actions";

export const metadata: Metadata = { title: HELP_WORDS.title };
export const dynamic = "force-dynamic";

/** Get help: book a call with the admin, or report a problem. ?open=call and ?open=problem start on that form. */
export default async function GetHelpPage({ searchParams }: { searchParams: Promise<{ open?: string }> }) {
  const [res, session, { open }] = await Promise.all([loadMyCalls(), getSession(), searchParams]);
  return (
    <PageFrame title={HELP_WORDS.title} back={{ href: "/me", label: "Me" }} area="me" width="reading">
      <GetHelp data={res.ok ? res.data : null} today={localDate(nowMs())} open={open === "call" || open === "problem" ? open : null} actions={{ book: bookMyCall, cancel: cancelMyCall, problem: askDoubt }} draftFor={"profile" in session ? session.profile.id : null} />
    </PageFrame>
  );
}
