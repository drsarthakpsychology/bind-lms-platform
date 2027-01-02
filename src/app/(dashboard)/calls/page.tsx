import type { Metadata } from "next";

import { GetHelp } from "@/components/calls/get-help";
import { PageFrame } from "@/components/ds";
import { getSession } from "@/lib/auth/session";
import { bookMyCall, cancelMyCall, loadMyCalls } from "@/lib/calls/actions";
import { localDate } from "@/lib/clinic/time";
import { nowMs } from "@/lib/crm/stages";
import { askDoubt } from "../doubts/actions";

export const metadata: Metadata = { title: "Help" };
export const dynamic = "force-dynamic";

/** Get help: book a call with the admin, or report a problem. ?open=call and ?open=problem start on that form; about=session and what= name the class they were in. */
export default async function GetHelpPage({ searchParams }: { searchParams: Promise<{ open?: string; about?: string; what?: string }> }) {
  const [res, session, { open, about, what }] = await Promise.all([loadMyCalls(), getSession(), searchParams]);
  return (
    <PageFrame title="Help" back={{ href: "/me", label: "Me" }} area="me" width="reading">
      <GetHelp data={res.ok ? res.data : null} today={localDate(nowMs())} open={open === "call" || open === "problem" ? open : null} wasThere={about === "session" && typeof what === "string" && what.trim() ? what.trim().slice(0, 200) : null} actions={{ book: bookMyCall, cancel: cancelMyCall, problem: askDoubt }} draftFor={"profile" in session ? session.profile.id : null} />
    </PageFrame>
  );
}
