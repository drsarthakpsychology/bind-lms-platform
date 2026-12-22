import { redirect } from "next/navigation";

/**
 * The old medicine search moved to Practice → Medicines . The pages below this one are for
 * admins only (src/lib/meds/old-library.ts).
 */
export default function PsychSearchPage() {
  redirect("/practice/medicines");
}
