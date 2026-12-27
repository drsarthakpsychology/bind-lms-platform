import * as Notifications from "expo-notifications";
import * as React from "react";
import { Platform } from "react-native";

import { useSession } from "@/auth";
import { changed } from "@/next/connections";

if (Platform.OS !== "web") {
  try {
    // Every notice keeps its sound, also while the app is open (Kavya's decision, round four).
    Notifications.setNotificationHandler({ handleNotification: async () => ({ shouldPlaySound: true, shouldSetBadge: false, shouldShowBanner: true, shouldShowList: true }) });
  } catch {
    /* notices are optional */
  }
}

/** A notice that arrives while the app is open also fetches again what it is about, so the page is never old. */
export function useNoticeRefresh(): void {
  const phase = useSession((s) => s.phase);
  const role = useSession((s) => s.me?.role);
  React.useEffect(() => {
    if (Platform.OS === "web" || phase !== "ready") return;
    const admin = role === "admin" || role === "view_admin";
    let sub: { remove: () => void } | null = null;
    try {
      sub = Notifications.addNotificationReceivedListener(() => changed(admin ? "all.admin" : "all.student"));
    } catch {
      /* notices are optional */
    }
    return () => sub?.remove();
  }, [phase, role]);
}
