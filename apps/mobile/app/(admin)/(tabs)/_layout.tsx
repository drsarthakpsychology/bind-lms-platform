import { BookOpenCheck, Ellipsis, House, Stethoscope, Users } from "lucide-react-native";

import { TabBar } from "@/nav/tabs";

/** Admins: Today, Students, Clinic, Teaching, More, the same places as the website. More holds Messages, Admissions and Settings. */
export default function AdminTabs() {
  return (
    <TabBar
      tabs={[
        { name: "admin/home", title: "Today", icon: House },
        { name: "admin/students", title: "Students", icon: Users },
        { name: "admin/clinic/index", title: "Clinic", icon: Stethoscope },
        { name: "admin/teaching/index", title: "Teaching", icon: BookOpenCheck },
        { name: "admin/more", title: "More", icon: Ellipsis },
      ]}
    />
  );
}
