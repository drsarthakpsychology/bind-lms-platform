import { ART_NAMES, artSvg } from "@/components/front/step-art";

/** The drawings of the homepage as picture files, made once when the site is built. */
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => ART_NAMES.map((n) => ({ name: `${n}.svg` }));

export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const svg = artSvg((await params).name.replace(/\.svg$/, ""));
  if (!svg) return new Response(null, { status: 404 });
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml; charset=utf-8", "Cache-Control": "public, max-age=86400" } });
}
