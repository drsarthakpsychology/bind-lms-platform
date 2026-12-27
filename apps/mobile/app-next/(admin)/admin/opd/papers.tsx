import { useLocalSearchParams } from "expo-router";

import { PapersPage } from "@/next/opd/papers";

/** Case papers. Find any case, its paper and its reflection. */
export default function Page() {
  const p = useLocalSearchParams<{ show?: string }>();
  return <PapersPage show={p.show} />;
}
