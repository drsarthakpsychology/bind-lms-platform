import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { generateMetadata as liveMeta } from "@/app/free/tests/[id]/page";
import { FreeTest } from "@/components/front/pages/free-tools";
import { INSTRUMENTS, getInstrument } from "@/lib/free/tests";

/** The new /free/tests/... to look at before the switch day (src/lib/front/live.ts). */
type Params = { params: Promise<{ id: string }> };
export const generateStaticParams = () => INSTRUMENTS.map(({ id }) => ({ id }));
export const generateMetadata = async (p: Params): Promise<Metadata> => ({ ...(await liveMeta(p)), robots: { index: false, follow: false } });

export default async function Trial({ params }: Params) {
  const x = getInstrument((await params).id);
  if (!x) notFound();
  return <FreeTest inst={x} live={false} />;
}
