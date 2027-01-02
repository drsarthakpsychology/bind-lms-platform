import { usePathname } from "expo-router";
import * as React from "react";

import { useTodayNow } from "@/next/api/today";
import { stripStore } from "@/next/kit";
import { placeStore } from "./place";

/** "Go on": he went away from the queue in the middle. The kit draws it above the bar; it leads back to the same card. */
export function LeftStrip(): React.ReactNode {
  const at = placeStore.use((s) => s);
  const path = usePathname();
  // On Today itself the queue is on the page already.
  const on = at.inside && path !== "/admin/home";
  React.useEffect(() => {
    if (!on) stripStore.set({ on: null });
  }, [on]);
  return on ? <Count kind={at.kind} cardKey={at.key} /> : null;
}

function Count({ kind, cardKey }: { kind: string | null; cardKey: string | null }) {
  const d = useTodayNow().data;
  const cards = d ? (kind ? d.cards.filter((c) => c.kind === kind) : d.cards) : [];
  const n = cards.length;
  const key = cards.some((c) => c.key === cardKey) ? cardKey : null;
  const q = [kind ? `kind=${kind}` : "", key ? `key=${encodeURIComponent(key)}` : ""].filter(Boolean).join("&");
  React.useEffect(() => {
    stripStore.set({ on: n ? { text: kind ? "Go on where you stopped" : "Go on with Today", to: `/admin/queue${q ? `?${q}` : ""}` } : null });
    return () => stripStore.set({ on: null });
  }, [n, q, kind]);
  return null;
}
