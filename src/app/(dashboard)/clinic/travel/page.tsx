import type { Metadata } from "next";

import { PageFrame } from "@/components/ds";
import { TravelView } from "@/components/clinic/travel-view";
import { clinicMyTravel, clinicSaveHeldUp, clinicSaveTravel } from "@/lib/clinic/actions";
import { ClinicNotReady } from "../../_clinic/not-ready";

export const metadata: Metadata = { title: "Travel" };
export const dynamic = "force-dynamic";

/** Travel for each OPD day and event to come, and "I am held up" on the day. */
export default async function TravelPage({ searchParams }: { searchParams: Promise<{ late?: string }> }) {
  const [r, { late }] = await Promise.all([clinicMyTravel(), searchParams]);
  return (
    <PageFrame title="Travel" width="reading">
      {!r.ok ? <ClinicNotReady error={r.code === "unavailable" ? "Not switched on yet." : r.error} /> : !r.data.ready ? <ClinicNotReady error="Not switched on yet." /> : <TravelView first={r.data} late={late === "1"} actions={{ travel: clinicSaveTravel, heldUp: clinicSaveHeldUp }} />}
    </PageFrame>
  );
}
