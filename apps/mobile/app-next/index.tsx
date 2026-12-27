import { Redirect } from "expo-router";

import { useSession } from "@/auth";
import { homeHref } from "@/nav/targets";

/** The front door: signed out to Sign in, everyone else to their own Today. */
export default function Index() {
  const phase = useSession((s) => s.phase);
  const me = useSession((s) => s.me);
  if (phase === "loading") return null;
  return <Redirect href={phase === "visitor" ? "/welcome" : homeHref(me)} />;
}
