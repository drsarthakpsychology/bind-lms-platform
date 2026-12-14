/** The admin's notice line for one open report: Doubts reports say what was flagged, wall reports keep their old line. */
export function reportTitle(r: { doubt_id?: unknown; doubt_reply_id?: unknown }): string {
  if (r.doubt_reply_id) return "An answer was reported";
  if (r.doubt_id) return "A doubt was reported";
  return "A post was reported";
}
