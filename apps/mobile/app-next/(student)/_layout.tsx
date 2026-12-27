import { TabsFrame, type TabDef } from "@/next/frame/tabs";

const TABS: TabDef[] = [
  { name: "home", title: "Today", icon: "today" },
  { name: "learn", title: "Learn", icon: "book" },
  { name: "practise", title: "Practise", icon: "game" },
  { name: "clinic", title: "Clinic", icon: "clinic" },
  { name: "me", title: "Me", icon: "me" },
];
export default function StudentTabs() {
  return <TabsFrame tabs={TABS} />;
}
