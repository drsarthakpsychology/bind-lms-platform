import { redirect } from "next/navigation";
import { requireFeature } from "@/lib/flags";
import { openOne } from "@/lib/prep/written-home";
import type { Shape } from "@/lib/prep/written-items";
import { prepViewer } from "../../viewer";

type Search = Record<"kind" | "subject" | "topic" | "marks" | "shape" | "not", string | string[] | undefined>;

/** /prep/written/open?kind=long&subject=&topic=&marks=: picks one question (new ones first, then weak ones) and opens it. */
export default async function OpenOnePage({ searchParams }: { searchParams: Promise<Partial<Search>> }) {
  await requireFeature("learn");
  const q = await searchParams;
  const one = (k: keyof Search) => (typeof q[k] === "string" && q[k] ? (q[k] as string).slice(0, 120) : undefined);
  const kind = one("kind") === "short" ? "short" : "long";
  const pick = { subject: one("subject"), topic: one("topic"), marks: Number(one("marks")) || undefined, shape: one("shape") as Shape | undefined };
  const id = await openOne((await prepViewer()).id, kind, { ...pick, not: one("not") });
  if (!id) redirect(`/prep/${kind}${pick.subject ? `?subject=${encodeURIComponent(pick.subject)}` : ""}`);
  const keep = new URLSearchParams();
  for (const k of ["subject", "topic", "marks", "shape"] as const) if (one(k)) keep.set(k, one(k)!);
  redirect(`/prep/written/${kind}/${id}${keep.size ? `?${keep}` : ""}`);
}
