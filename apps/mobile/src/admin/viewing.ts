import { router } from "expo-router";

import { onSignedOut } from "@/auth";
import { createStore } from "@/lib/store";

/**
 * "View as student": an admin opens the student tabs to see VIBHA the way
 * students see it (the website's setViewMode("student")). The app keeps the
 * admin signed in; a small bar above the tab bar leads back.
 */
export const viewAsStore = createStore<{ on: boolean }>({ on: false });
onSignedOut(() => viewAsStore.set({ on: false }));

export function startViewAs(): void {
  viewAsStore.set({ on: true });
  router.replace("/home");
}

export function stopViewAs(): void {
  viewAsStore.set({ on: false });
  router.replace("/admin/home");
}

export const useViewingAsStudent = () => viewAsStore.use((s) => s.on);
