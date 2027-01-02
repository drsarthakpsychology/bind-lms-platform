import { useLocalSearchParams } from "expo-router";

import { Setup } from "@/next/gates/setup";

/** The link from the welcome email: https://vibhapsychology.com/setup?t=... (older links say `token`). */
export default function Page() {
  const { t, token } = useLocalSearchParams<{ t?: string; token?: string }>();
  const given = t || token;
  return <Setup token={typeof given === "string" ? given : ""} />;
}
