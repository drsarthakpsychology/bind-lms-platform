import { LeftStrip } from "@/next/today/strip";
import { TabsFrame, type TabDef } from "@/next/frame/tabs";

const TABS: TabDef[] = [
  { name: "admin/home", title: "Today", icon: "today" },
  { name: "admin/students", title: "Students", icon: "people" },
  { name: "admin/opd", title: "OPD", icon: "clinic" },
  { name: "admin/teaching", title: "Teaching", icon: "book" },
  { name: "admin/messages", title: "Messages", icon: "message" },
];
export default function AdminTabs() {
  return (
    <>
      <TabsFrame admin tabs={TABS} />
      <LeftStrip />
    </>
  );
}
