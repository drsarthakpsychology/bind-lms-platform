import type { Metadata } from "next";

import { PageFrame } from "@/components/ds";
import { MyTeamView } from "@/components/clinic/team/my-team";
import { teamDeleteAction, teamEditAction, teamPageAction, teamPostAction, teamReplyAction, teamShareAction } from "@/lib/clinic/team-update-actions";

export const metadata: Metadata = { title: "My team" };
export const dynamic = "force-dynamic";

/** My team: who is in it, how to reach them, and my lead's updates. */
export default async function MyTeamPage() {
  const r = await teamPageAction();
  return (
    <PageFrame title="My team" back={{ href: "/clinic", label: "Clinic" }} width="reading">
      {r.ok ? (
        <MyTeamView data={r.data} actions={{ share: teamShareAction, post: teamPostAction, edit: teamEditAction, remove: teamDeleteAction, reply: teamReplyAction }} />
      ) : (
        <p role="alert" className="type-small text-muted-foreground">
          {r.error}
        </p>
      )}
    </PageFrame>
  );
}
