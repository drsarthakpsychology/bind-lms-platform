import { redirect } from "next/navigation";

/** The old address of a long answer: links and notices sent before keep working. */
export default async function OldLongAnswerPage({ params }: { params: Promise<{ id: string }> }) {
  redirect(`/prep/written/long/${encodeURIComponent((await params).id)}`);
}
