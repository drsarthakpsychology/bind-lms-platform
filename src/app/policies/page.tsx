import type { Metadata } from "next";
import { publicPageMeta } from "@/lib/seo/page-meta";
import { getPolicies, type Policy } from "@/lib/policies";
import { Arrow } from "@/components/front/icons";
import { Head, Part } from "@/components/front/parts";
import { PlainPage, siteView } from "@/components/front/plain-page";
import { LEGAL } from "@/lib/legal-constants";

export const revalidate = 3600;

export const metadata: Metadata = publicPageMeta({
  title: "Policies",
  description:
    "The terms, privacy, refund, grievance and other policies that govern the VIBHA School of Psychology courses and website.",
  path: "/policies",
});

/**
 * Grouped by the question a reader arrives with, instead of fourteen
 * identical cards. Any policy not named here still shows, under "Other", so a
 * new policy file can never go missing from the index.
 */
const GROUPS: { title: string; slugs: string[] }[] = [
  { title: "Joining and paying", slugs: ["terms", "refund", "fees", "delivery"] },
  { title: "While you study", slugs: ["attendance", "examination", "certificate", "code-of-conduct", "confidentiality"] },
  { title: "Your data and this website", slugs: ["privacy", "cookies", "terms-of-use", "disclaimer"] },
  { title: "If something goes wrong", slugs: ["grievance"] },
];

function grouped(policies: Policy[]) {
  const bySlug = new Map(policies.map((p) => [p.meta.slug, p]));
  const used = new Set<string>();
  const out = GROUPS.map((g) => ({
    title: g.title,
    items: g.slugs.flatMap((s) => {
      const p = bySlug.get(s);
      if (!p) return [];
      used.add(s);
      return [p];
    }),
  })).filter((g) => g.items.length);
  const rest = policies.filter((p) => !used.has(p.meta.slug));
  if (rest.length) out.push({ title: "Other", items: rest });
  return out;
}

export default async function PoliciesIndexPage() {
  const groups = grouped(getPolicies());
  return (
    <PlainPage v={await siteView()} path="/policies">
      <Head path="/policies" word="Policies" title="The rules of the school"
        lead="For every learner and every visitor to vibhapsychology.com. The version in force on the day you pay is the one that governs your enrolment." />
      {groups.map((g) => (
        <Part key={g.title} title={g.title}>
          <ul className="l-list">
            {g.items.map((p) => (
              <li key={p.meta.slug}><a href={`/policies/${p.meta.slug}`}><span><b>{p.meta.title}</b><small>{p.meta.summary}</small></span><Arrow /></a></li>
            ))}
          </ul>
        </Part>
      ))}
      <Part title="Questions about a policy?">
        <p>
          Write to <a href={`mailto:${LEGAL.contactEmail}`}>{LEGAL.contactEmail}</a> or call{" "}
          <a href={`tel:${LEGAL.phone.replace(/\s+/g, "")}`}>{LEGAL.phone}</a>. VIBHA School of Psychology, {LEGAL.entityType}.
        </p>
      </Part>
    </PlainPage>
  );
}
