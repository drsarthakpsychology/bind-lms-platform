import * as React from "react";

import { useViewingAsStudent } from "@/admin/viewing";
import { useSession } from "@/auth";
import { useMustChoose } from "@/next/clinic/data";
import { mustStore } from "./must";

/**
 * A student who must still choose the OPD days is held on that page until it is done. Kavya looking at the student
 * side, a lectures only account and an ended batch are never held. Without an answer from the server nobody is.
 */
export function MustChoose() {
  const viewing = useViewingAsStudent();
  const on = useSession((s) => s.phase === "ready" && s.me?.role === "student" && s.me.scope !== "lectures_only" && !s.me.batchEnded && !s.me.startsOn);
  return on && !viewing ? <Hold /> : null;
}
function Hold(): null {
  const must = useMustChoose().data?.mustFill === true;
  const free = mustStore.use((s) => s.let);
  React.useEffect(() => mustStore.set({ to: must && !free ? "/clinic/choose" : null }), [must, free]);
  React.useEffect(() => () => mustStore.set({ to: null, let: false }), []);
  return null;
}
