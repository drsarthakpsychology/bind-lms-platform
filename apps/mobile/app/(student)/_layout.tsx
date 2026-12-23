import { BookOpen, CalendarDays, House, Target, User } from "lucide-react-native";
import * as React from "react";

import { OpdMustFill } from "@/clinic/must-fill";
import { MomentHost } from "@/moments/host";
import { loadStudySide } from "@/nav/study";
import { TabBar } from "@/nav/tabs";

/**
 * Students: Today, Learn, Practise, Clinic, Me, the same five as the website.
 * The route name `home` stays, so every old link still opens Today. Modules
 * and notes (the old Study tab, `/library`) open from Learn.
 */
export default function StudentTabs() {
  // The side of Modules and notes used last is read now, so the screen opens on it with no flicker.
  React.useEffect(() => void loadStudySide(), []);
  return (
    <>
      <TabBar
        tabs={[
          { name: "home", area: "home", title: "Today", icon: House },
          { name: "learn", area: "learn", title: "Learn", icon: BookOpen },
          { name: "practise", area: "practise", title: "Practise", icon: Target },
          { name: "clinic", area: "home", title: "Clinic", icon: CalendarDays },
          { name: "me", area: "me", title: "Me", icon: User },
        ]}
      />
      <MomentHost />
      {/* OPD preferences missing (students on the OPD list only): their form over the tabs until saved. */}
      <OpdMustFill />
    </>
  );
}
