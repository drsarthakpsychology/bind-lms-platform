import * as React from "react";
import { usePathname } from "expo-router";

import { backToAdmin, openAsTestStudent } from "@/admin/test-side";
import { stopViewAs, viewAsStore } from "@/admin/viewing";
import { session } from "@/auth";
import { open, openTab, toSide } from "./open";
import { isFirst } from "./place";

/**
 * Between Kavya's side and the student's side. Looking around puts the student's pages on top of his own, so Back and
 * "Back" in the line at the top both return to the very place he left: same page, same filter, same scroll.
 */
export function lookAround(): void {
  viewAsStore.set({ on: true });
  open("/home");
}
export function lookBack(): void {
  // Leaving the student's pages ends the look (useLookEnds). Not there: the app was loaded again in between.
  if (!toSide("(admin)")) stopViewAs();
}

/** The look ends when his own side is in front again, by whatever way he came back. */
export function useLookEnds(top: string | undefined): void {
  const was = React.useRef(top);
  React.useEffect(() => {
    if (top === "(admin)" && was.current !== "(admin)") viewAsStore.set({ on: false });
    was.current = top;
  }, [top]);
}

/** Where he was when he became the test student. That is another sign-in, so his pages can not wait underneath. */
let left: string | null = null;
export function useHere(): string {
  return usePathname();
}
export async function tryAsStudent(from: string): Promise<void> {
  await openAsTestStudent();
  left = session.isTestStudent() ? from : null;
}
export async function endTry(): Promise<void> {
  await backToAdmin();
  const to = left;
  left = null;
  if (session.isTestStudent() || !to?.startsWith("/admin/") || to === "/admin/home") return;
  // His side stands again first; only then a page can go on top of it.
  await new Promise((r) => setTimeout(r, 60));
  if (isFirst(to)) openTab(to);
  else open(to);
}
