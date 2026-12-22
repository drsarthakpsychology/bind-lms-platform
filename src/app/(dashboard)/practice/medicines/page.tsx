import type { Metadata } from "next";
import { GROUPS, medIndex } from "@/lib/meds";
import { classIndex } from "@/lib/meds/classes";
import { Pill } from "lucide-react";
import { IconTile, PageFrame } from "@/components/ds";
import { MedicineLibrary } from "@/components/play/medicine-library";

export const metadata: Metadata = { title: "Medicines" };

/** /practice/medicines: the family pages and an instant search across every medicine. */
export default function MedicinesPage() {
  return (
    <PageFrame title="Medicines" kicker="Library" area="library" band art={<IconTile><Pill /></IconTile>}>
      <MedicineLibrary rows={medIndex()} groups={GROUPS} families={classIndex()} />
    </PageFrame>
  );
}
