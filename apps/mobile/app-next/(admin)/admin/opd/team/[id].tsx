import { useLocalSearchParams } from "expo-router";

import { TeamPage } from "@/next/opd/teams";

/** One team. Message a team and change who is in it. */
export default function Page() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <TeamPage id={id ?? ""} />;
}
