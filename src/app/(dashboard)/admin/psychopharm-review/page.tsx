import { redirect } from "next/navigation";

/**
 * The old medicine editor is hidden: it saved to pages no student can open (src/lib/meds/old-library.ts).
 * Its data and code are kept (_v2/medicine-editor.tsx, /api/psychopharm) for an editor that changes the pages students read.
 */
export default function OldMedicineListPage() {
  redirect("/practice/medicines");
}
