import { useLocalSearchParams } from "expo-router";

import { gamePage } from "@/next/practise/pages";

/** One game by its name: quiz, revise, blitz, duel, mse, ward, escape. */
export default function Page() {
  const { id = "" } = useLocalSearchParams<{ id: string }>();
  return gamePage(id);
}
