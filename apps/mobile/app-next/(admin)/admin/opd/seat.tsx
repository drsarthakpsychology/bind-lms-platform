import { useLocalSearchParams } from "expo-router";

import { SeatPage } from "@/next/opd/seat";

/** Fill a seat. Choose who takes a free place. */
export default function Page() {
  const p = useLocalSearchParams<{ date?: string; half?: string; who?: string; student?: string }>();
  return <SeatPage date={p.date} half={p.half} who={p.who ?? p.student} />;
}
