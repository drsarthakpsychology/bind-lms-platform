import { Stack } from "expo-router";
import * as React from "react";

import { PageStack } from "@/next/frame/stack";
import { restoreUploads } from "@/next/teaching/uploads";

/** Kavya's side: the five first pages and everything that opens on top of them. Only admins come in here (src/nav/guard.ts). */
export default function AdminPages() {
  // A video that was on its way when the app was closed goes on.
  React.useEffect(() => {
    void restoreUploads();
  }, []);
  return (
    <PageStack>
      <Stack.Screen name="(tabs)" options={{ animation: "none" }} />
    </PageStack>
  );
}
