import { useTodayNow } from "@/next/api/today";
import { useWaitingCount } from "@/next/messages/waits";
import { useWays } from "@/next/today/view";
import { LeftStrip } from "@/next/today/strip";
import { TabsFrame, type TabDef } from "@/next/frame/tabs";

const TABS: TabDef[] = [
  { name: "admin/home", title: "Today", icon: "today" },
  { name: "admin/students", title: "Students", icon: "people" },
  { name: "admin/opd", title: "OPD", icon: "clinic" },
  { name: "admin/teaching", title: "Teaching", icon: "book" },
  { name: "admin/messages", title: "Messages", icon: "message" },
];
/** The mark on a tab says the same number as the page behind it. */
export default function AdminTabs() {
  useWays();
  const today = useTodayNow().data?.counts.waiting ?? 0;
  const talks = useWaitingCount();
  const tabs = TABS.map((t) => (t.name === "admin/home" ? { ...t, count: today } : t.name === "admin/messages" ? { ...t, count: talks } : t));
  return (
    <>
      <TabsFrame admin tabs={tabs} />
      <LeftStrip />
    </>
  );
}
