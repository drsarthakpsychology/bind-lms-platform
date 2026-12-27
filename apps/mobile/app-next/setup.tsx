import { useLocalSearchParams } from "expo-router";

import { Setup } from "@/next/gates/setup";

/** The link from the welcome email: https://vibhapsychology.com/setup?token=... */
export default function Page() {
  const { token } = useLocalSearchParams<{ token?: string }>();
  return <Setup token={typeof token === "string" ? token : ""} />;
}
