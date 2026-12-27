import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { publicPageMeta } from "@/lib/seo/page-meta";
import { breadcrumbNode, webPageNode } from "@/lib/seo/structured-data";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { getPolicies, getPolicy } from "@/lib/policies";
import { PolicyLayout } from "@/components/policies/policy-layout";
import { policyMdxComponents } from "@/components/policies/policy-mdx";
import { SiteFooter } from "@/components/site/site-footer";
import { LEGAL } from "@/lib/legal-constants";

export const revalidate = 3600;

/** One route per policy: all 14 pre-rendered at build (editable content). */
export function generateStaticParams() {
  return getPolicies().map((p) => ({ slug: p.meta.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const policy = getPolicy(slug);
  if (!policy) {
    return { title: "Policy not found", robots: { index: false, follow: false } };
  }
  return publicPageMeta({ title: policy.meta.title, description: policy.meta.summary, path: `/policies/${policy.meta.slug}` });
}

export default async function PolicyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const policies = getPolicies();
  const policy = getPolicy(slug);
  if (!policy) notFound();

  return (
    <div className="flex min-h-dvh flex-col bg-surface-1">
      <JsonLd
        nodes={[
          webPageNode({
            path: `/policies/${policy.meta.slug}`,
            name: `${policy.meta.title}: ${LEGAL.operatingName}`,
            description: policy.meta.summary,
            dateModified: policy.meta.lastUpdated,
          }),
          breadcrumbNode([
            { name: "Policies", path: "/policies" },
            { name: policy.meta.title, path: `/policies/${policy.meta.slug}` },
          ]),
        ]}
      />
      <PolicyLayout policies={policies} current={policy} headings={policy.headings}>
        <MDXRemote
          source={policy.body}
          components={policyMdxComponents}
          options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}
        />
      </PolicyLayout>
      <SiteFooter />
    </div>
  );
}
