import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { generateMetadata as liveMeta } from "@/app/free/calm/[id]/page";
import { FreeCalm } from "@/components/front/pages/free-tools";
import { CALM_TOOLS, getCalmTool } from "@/lib/free/calm";

/** The new /free/calm/... to look at before the switch day (src/lib/front/live.ts). */
type Params = { params: Promise<{ id: string }> };
export const generateStaticParams = () => CALM_TOOLS.map(({ id }) => ({ id }));
export const generateMetadata = async (p: Params): Promise<Metadata> => ({ ...(await liveMeta(p)), robots: { index: false, follow: false } });

export default async function Trial({ params }: Params) {
  const x = getCalmTool((await params).id);
  if (!x) notFound();
  return <FreeCalm id={x.id} live={false} />;
}
