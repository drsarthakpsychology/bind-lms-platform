import type { Metadata } from "next";
import { metadata as liveMeta } from "@/app/free/help/page";
import { FreeHelp } from "@/components/front/pages/free-tools";

/** The new /free/help to look at before the switch day (src/lib/front/live.ts). */
export const metadata: Metadata = { ...liveMeta, robots: { index: false, follow: false } };

export default function Trial() {
  return <FreeHelp live={false} />;
}
