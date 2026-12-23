import { redirect } from "next/navigation";

/** /prep/<subject>/long: the Long answers page, with this subject picked. */
export default async function LongSubjectPage({ params }: { params: Promise<{ subject: string }> }) {
  const { subject } = await params;
  redirect(`/prep/long?subject=${encodeURIComponent(subject)}`);
}
