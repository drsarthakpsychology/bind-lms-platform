import { redirect } from "next/navigation";

/** Website enquiries are the people not yet students on the one People page. Old links keep their filters. */
export default async function AdminEnquiriesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const p = new URLSearchParams({ view: "not_converted" });
  for (const [k, v] of Object.entries(await searchParams)) if (typeof v === "string") p.set(k, v);
  redirect(`/admin/people?${p}`);
}
