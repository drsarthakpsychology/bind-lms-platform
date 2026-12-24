import { redirect } from "next/navigation";
import { medForSlug } from "@/lib/meds/slug";

/** The old editor of one medicine, hidden (see ../../../psychopharm-review/page.tsx): the page students read opens. */
export default async function OldMedicineEditorPage({ params }: { params: Promise<{ drug: string }> }) {
  const med = medForSlug((await params).drug);
  redirect(med ? `/practice/medicines/${med.id}` : "/practice/medicines");
}
