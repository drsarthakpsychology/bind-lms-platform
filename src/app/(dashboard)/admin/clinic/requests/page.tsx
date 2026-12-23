// Stand-in so the menu has a page to open. agent/requests-cases builds the real Requests page: at the merge, take that file.
import LeavePage from "../leave/page";

export const dynamic = "force-dynamic";
export const metadata = { title: "Requests" };

export default function RequestsPage(props: Parameters<typeof LeavePage>[0]) {
  return <LeavePage {...props} />;
}
