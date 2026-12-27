import { useLocalSearchParams } from "expo-router";

import { OpdDay } from "@/next/opd/day";

/** OPD. See who comes on a day and put right what is wrong with it. `?date=2026-12-29` opens that day. */
export default function Page() {
  const { date } = useLocalSearchParams<{ date?: string }>();
  return <OpdDay key={date ?? "today"} at={date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : undefined} />;
}
