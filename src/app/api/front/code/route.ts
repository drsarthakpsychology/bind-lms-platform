import { qrPath } from "@/components/clinic/qr";
import { frontView, readFacts } from "@/lib/front/facts";
import { seatText, withText } from "../../../../../public/front/fee.js";

/**
 * GET /api/front/code?how=person|online: the code a visitor on a laptop scans
 * to write from the phone. It holds the same message as the button beside it.
 */
export async function GET(request: Request) {
  const how = new URL(request.url).searchParams.get("how") === "online" ? "online" : "person";
  const v = frontView(await readFacts(), Date.now());
  const { d, size } = qrPath(withText(v.whatsapp, seatText(v.batch, how)));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-3 -3 ${size + 6} ${size + 6}" shape-rendering="crispEdges"><path fill="#fff" d="M-3-3h${size + 6}v${size + 6}h-${size + 6}z"/><path fill="#10131f" d="${d}"/></svg>`;
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml; charset=utf-8", "Cache-Control": "public, max-age=600" } });
}
