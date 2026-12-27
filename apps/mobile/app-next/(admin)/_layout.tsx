import { Stack } from "expo-router";

import { PageStack } from "@/next/frame/stack";

/** Kavya's side: the five first pages and everything that opens on top of them. Only admins come in here (src/nav/guard.ts). */
export default function AdminPages() {
  return (
    <PageStack>
      <Stack.Screen name="(tabs)" options={{ animation: "none" }} />
    </PageStack>
  );
}
