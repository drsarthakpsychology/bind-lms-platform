import { frontView, readFacts } from "@/lib/front/facts";
import { trial } from "@/lib/front/live";
import { searchList } from "@/lib/front/search-list";

/** What the search of the public pages knows (public/front/nav.js), made once and again at most every ten minutes. */
export const dynamic = "force-static";
export const revalidate = 600;

export async function GET() {
  const list = searchList(frontView(await readFacts(), Date.now())).map((x) => (x.go ? { ...x, go: { ...x.go, href: trial(x.go.href) } } : x));
  return Response.json(list, { headers: { "Cache-Control": "public, max-age=600", "X-Robots-Tag": "noindex" } });
}
