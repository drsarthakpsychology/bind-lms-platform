import { redirect } from "next/navigation";

/** Part of the old medicine editor, hidden (see ../page.tsx). */
export default function OldMedicineQueuePage() {
  redirect("/practice/medicines");
}
