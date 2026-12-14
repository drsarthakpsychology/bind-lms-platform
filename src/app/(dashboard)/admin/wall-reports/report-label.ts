import type { AdminWallReport } from "@/lib/app-api/admin-r2b";

/** One plain line saying what was reported and where, for the admin queue. */
export function reportLabel(r: Pick<AdminWallReport, "source" | "about" | "kind" | "author" | "where">): string {
  const thing = r.source === "doubts" ? (r.kind === "reply" ? "answer in Doubts" : "doubt") : r.kind === "reply" ? "reply on the class wall" : "post on the class wall";
  const writer = r.author ? ` by ${r.author}` : "";
  if (r.about === "person") return `The person who wrote this ${thing}${writer}`;
  return `A ${thing}${writer}`;
}
