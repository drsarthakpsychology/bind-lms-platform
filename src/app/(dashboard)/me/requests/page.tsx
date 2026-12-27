import type { Metadata } from "next";

import { EmptyLine, PageFrame } from "@/components/ds";
import { cancelRequest, loadMyRequests, sendRequest } from "@/lib/course-end/actions";
import { getSession } from "@/lib/auth/session";
import { MyRequests } from "@/components/course-end/my-requests";

export const metadata: Metadata = { title: "Letters and certificates" };
export const dynamic = "force-dynamic";

/** My requests: ask for a letter, the certificate or a copy of the data, and see where each one stands. */
export default async function MyRequestsPage({ searchParams }: { searchParams: Promise<{ ask?: string }> }) {
  const [res, session, { ask }] = await Promise.all([loadMyRequests(), getSession(), searchParams]);
  return (
    <PageFrame title="Letters and certificates" back={{ href: "/achievements", label: "Certificates and badges" }} area="me" width="reading">
      {!res.ok ? (
        <EmptyLine title="Could not load your requests">Refresh the page to try again.</EmptyLine>
      ) : !res.data.ready ? (
        <EmptyLine title="Not switched on yet">You will be able to ask for a letter, your certificate and your data here.</EmptyLine>
      ) : (
        <MyRequests ask={ask === "certificate" || ask === "letter" ? ask : null} data={res.data} send={sendRequest} cancel={cancelRequest} draftFor={"profile" in session ? session.profile.id : null} />
      )}
    </PageFrame>
  );
}
