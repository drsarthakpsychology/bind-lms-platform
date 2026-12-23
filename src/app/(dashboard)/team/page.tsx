// Stand-in so the menu has a page to open. agent/team-updates builds the real My team page: at the merge, take that file.
import OpdPage from "../opd/page";

export const metadata = { title: "My team" };

export default function TeamPage() {
  return <OpdPage searchParams={Promise.resolve({ view: "availability" })} />;
}
