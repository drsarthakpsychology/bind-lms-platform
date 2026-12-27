import { HomePage } from "@/components/home/home-page";
import { ReturningStudentRedirect } from "@/components/landing/returning-student-redirect";
import { JsonLd } from "@/components/seo/json-ld";
import { publicPageMeta } from "@/lib/seo/page-meta";
import { faqNode, leadNode, organizationNode, websiteNode } from "@/lib/seo/structured-data";
import type { Metadata } from "next";

const HOME_TITLE = "VIBHA School of Psychology: Practical Training and Internship";
const HOME_DESCRIPTION =
  "Practical psychology training and supervised internship in Ahmedabad and online. Interview real patients under psychiatrists' supervision, write treatment plans and earn internship hours.";

/**
 * Public front door: the highest-traffic route. Statically rendered with a
 * one-hour ISR revalidate so it's CDN-cacheable (the previous version read
 * cookies() via getSession, which opts the route out of caching entirely).
 * Returning students are bounced to /dashboard client-side after hydration;
 * auth on every protected route still lives in the route-group layouts and
 * middleware, so removing the server-side gate here can't weaken protection.
 */
export const revalidate = 3600;

export const metadata: Metadata = publicPageMeta({
  title: HOME_TITLE,
  absolute: true,
  description: HOME_DESCRIPTION,
  path: "/",
});

export default function Home() {
  return (
    <>
      <JsonLd nodes={[organizationNode(HOME_DESCRIPTION), websiteNode(), leadNode(), faqNode()]} />
      <ReturningStudentRedirect />
      <HomePage />
    </>
  );
}
