import { Redirect } from "expo-router";

import { KitPage } from "@/next/kit-page";

/** The page of all parts, with invented words: only in the build with invented people. */
export default function Kit() {
  return process.env.EXPO_PUBLIC_API_MODE === "mock" ? <KitPage /> : <Redirect href="/" />;
}
