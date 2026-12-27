import * as React from "react";

import { useAdminRole } from "@/admin/role";
import { useOffline } from "@/api/online";
import { Empty, Notice, Screen, dayWords, timeWords } from "@/next/kit";

/** A page only a full admin may open. Someone who only looks reads why. */
export function FullAdmin({ title, children }: { title: string; children: React.ReactNode }) {
  const { canWrite } = useAdminRole();
  if (canWrite) return <>{children}</>;
  return (
    <Screen title={title} back="/admin/more">
      <Empty title="Only a full admin can open this" pose="think">
        You can look at everything else. Ask Kavya to change something here.
      </Empty>
    </Screen>
  );
}

/** Changes here never wait for the internet: an old switch that arrives later would surprise him. */
export function NeedsNet() {
  return useOffline() ? <Notice tone="careful" icon="offline">{"You can read this. To change something you need internet."}</Notice> : null;
}

const india = (iso: string) => new Date(Date.parse(iso) + 330 * 60_000).toISOString();
export const dayOf = (iso: string): string => india(iso).slice(0, 10);
export const timeOf = (iso: string): string => timeWords(india(iso).slice(11, 16));
/** "Today, 2:10 pm", "Monday 21 December, 9:00 am". */
export const whenOf = (iso: string): string => `${dayWords(dayOf(iso))}, ${timeOf(iso)}`;
export function agoOf(iso: string | null, now = Date.now()): string {
  if (!iso) return "never used";
  const min = Math.round((now - Date.parse(iso)) / 60_000);
  if (min < 60) return min < 2 ? "used now" : `used ${min} minutes ago`;
  const h = Math.round(min / 60);
  if (h < 24) return h === 1 ? "used an hour ago" : `used ${h} hours ago`;
  const d = Math.round(h / 24);
  return d === 1 ? "used yesterday" : d < 45 ? `used ${d} days ago` : "not used for a long time";
}
