import { pageResponse } from "@/lib/front/pages";

/**
 * The new versions of two pages that already exist. Before the switch day they
 * are only here, to look at; afterwards next.config.ts serves them at
 * /psychology-internship and /free (src/lib/front/live.ts).
 */
export const dynamic = "force-static";
export const dynamicParams = false;
export const revalidate = 600;
export const generateStaticParams = () => [{ page: "psychology-internship" }, { page: "free" }];

export async function GET(_: Request, { params }: { params: Promise<{ page: string }> }) {
  return pageResponse((await params).page === "free" ? "/free" : "/psychology-internship");
}
