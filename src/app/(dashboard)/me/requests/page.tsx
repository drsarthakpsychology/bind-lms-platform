import type { Metadata } from "next";

import { EmptyLine, PageFrame } from "@/components/ds";
import { cancelRequest, loadMyRequests, sendRequest } from "@/lib/course-end/actions";
import { MyRequests } from "@/components/course-end/my-requests";

export const metadata: Metadata = { title: "My requests" };
export const dynamic = "force-dynamic";

/** My requests: ask for a letter, a printed certificate or a copy of the data, and see where each one stands. */
export default async function MyRequestsPage() {
  const res = await loadMyRequests();
  return (
    <PageFrame title="My requests" area="me" width="reading">
      {!res.ok ? (
        <EmptyLine title="Could not load your requests">Refresh the page to try again.</EmptyLine>
      ) : !res.data.ready ? (
        <EmptyLine title="Not switched on yet">You will be able to ask for a letter, a printed certificate and your data here.</EmptyLine>
      ) : (
        <MyRequests data={res.data} send={sendRequest} cancel={cancelRequest} />
      )}
    </PageFrame>
  );
}
