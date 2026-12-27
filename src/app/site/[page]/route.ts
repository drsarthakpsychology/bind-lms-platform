import { pageResponse } from "@/lib/front/pages";

/**
 * The new versions of the pages that already exist. Before the switch day they
 * are only here, to look at; afterwards next.config.ts serves them at
 * /psychology-internship, /free and /waitlist (src/lib/front/live.ts).
 */
const PAGES = ["psychology-internship", "free", "waitlist"] as const;

export const dynamic = "force-static";
export const dynamicParams = false;
export const revalidate = 600;
export const generateStaticParams = () => PAGES.map((page) => ({ page }));

export async function GET(_: Request, { params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  const at = PAGES.find((x) => x === page);
  return at ? pageResponse(`/${at}`) : new Response(null, { status: 404 });
}
