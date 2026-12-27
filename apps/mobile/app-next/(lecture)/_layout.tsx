import { TabsFrame, type TabDef } from "@/next/frame/tabs";

const TABS: TabDef[] = [
  { name: "lo/home", title: "Today", icon: "today" },
  { name: "lo/lectures", title: "Lectures", icon: "video" },
  { name: "lo/doubts", title: "Doubts", icon: "help" },
  { name: "lo/me", title: "Me", icon: "me" },
];
export default function LectureTabs() {
  return <TabsFrame tabs={TABS} />;
}
