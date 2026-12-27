import { useLocalSearchParams } from "expo-router";

import { casePage } from "@/next/practise/pages";

/** A practice patient: daily, detective, wwyd, investigate. */
export default function Page() {
  const { id = "" } = useLocalSearchParams<{ id: string }>();
  return casePage(id);
}
