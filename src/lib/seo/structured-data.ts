import { BRAND } from "@/lib/brand";
import { LEGAL } from "@/lib/legal-constants";
import { FACULTY_LEAD, FAQ, HOURS, LEADERSHIP } from "@/components/home/content";
import { FRONT_LIVE } from "@/lib/front/live";
import { CANONICAL_ORIGIN } from "./canonical-host";

/**
 * Structured data for the public pages (schema.org, read by search engines).
 * Rule: only facts a visitor can also read on the page. No ratings, no
 * reviews, no price (the fee is given on the call), no start date that has
 * passed, no other organisation's name.
 */
const abs = (path: string) => (path === "/" ? `${CANONICAL_ORIGIN}/` : `${CANONICAL_ORIGIN}${path}`);

export const ORG_ID = abs("/#organization");
export const SITE_ID = abs("/#website");
export const LEAD_ID = abs("/#sarthak-dave");
export const COURSE_ID = abs("/psychology-internship#course");

const ADDRESS = {
  "@type": "PostalAddress",
  streetAddress: "M2, Mahakant Complex, Ellisbridge, Paldi",
  addressLocality: "Ahmedabad",
  addressRegion: "Gujarat",
  postalCode: "380007",
  addressCountry: "IN",
} as const;

export function organizationNode(description: string) {
  return {
    "@type": "EducationalOrganization",
    "@id": ORG_ID,
    name: BRAND.name,
    alternateName: BRAND.shortName,
    description,
    url: abs("/"),
    logo: abs("/brand/vibha-512.png"),
    image: abs("/opengraph-image.jpg"),
    email: LEGAL.contactEmail,
    telephone: LEGAL.phone,
    address: ADDRESS,
    contactPoint: { "@type": "ContactPoint", contactType: "admissions", telephone: LEGAL.phone, email: LEGAL.contactEmail },
    founder: [{ "@id": LEAD_ID }, { "@type": "Person", name: LEADERSHIP[0].name }],
  };
}

export function websiteNode() {
  return {
    "@type": "WebSite",
    "@id": SITE_ID,
    name: BRAND.name,
    alternateName: BRAND.shortName,
    url: abs("/"),
    inLanguage: "en-IN",
    publisher: { "@id": ORG_ID },
  };
}

export function leadNode() {
  return {
    "@type": "Person",
    "@id": LEAD_ID,
    name: "Dr. Sarthak Dave",
    honorificSuffix: "MBBS, MD (Psychiatry)",
    jobTitle: FACULTY_LEAD.role,
    description: FACULTY_LEAD.text,
    worksFor: { "@id": ORG_ID },
  };
}

/** The homepage questions, word for word as shown. */
export function faqNode(items: readonly { q: string; a: string }[] = FAQ) {
  return {
    "@type": "FAQPage",
    "@id": abs("/#faq"),
    mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

/** Questions a page answers. Only facts that also stand on that page. */
export function questionsNode(path: string, list: readonly { q: string; a: string }[]) {
  return {
    "@type": "FAQPage",
    "@id": abs(`${path}#questions`),
    mainEntity: list.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

/** Who teaches, in the order of the page. */
export function teachersNode(path: string, list: readonly { name: string; role: string }[]) {
  return {
    "@type": "ItemList",
    "@id": abs(`${path}#teachers`),
    itemListElement: list.map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: { "@type": "Person", ...(i === 0 ? { "@id": LEAD_ID } : {}), name: t.name, description: t.role, affiliation: { "@id": ORG_ID } },
    })),
  };
}

export function internshipCourseNode(name: string, description: string) {
  return {
    "@type": "Course",
    "@id": COURSE_ID,
    name,
    description,
    url: abs("/psychology-internship"),
    inLanguage: "en-IN",
    provider: { "@type": "EducationalOrganization", "@id": ORG_ID, name: BRAND.name, url: abs("/") },
    // The fee is told on the call, so the page says "paid" and no number.
    offers: { "@type": "Offer", category: "Paid", url: abs(FRONT_LIVE ? "/fees" : "/waitlist") },
    hasCourseInstance: [
      {
        "@type": "CourseInstance",
        name: "In person, Ahmedabad: supervised patient interviews",
        courseMode: "Onsite",
        courseWorkload: HOURS,
        location: { "@type": "Place", name: BRAND.name, address: ADDRESS },
        instructor: { "@type": "Person", "@id": LEAD_ID, name: "Dr. Sarthak Dave" },
      },
      {
        "@type": "CourseInstance",
        name: "Online: weekend live discussions with psychiatrists",
        courseMode: "Online",
        instructor: { "@type": "Person", "@id": LEAD_ID, name: "Dr. Sarthak Dave" },
      },
    ],
  };
}

export function webPageNode(p: { path: string; name: string; description: string; dateModified?: string }) {
  return {
    "@type": "WebPage",
    "@id": abs(p.path),
    url: abs(p.path),
    name: p.name,
    description: p.description,
    inLanguage: "en-IN",
    ...(p.dateModified ? { dateModified: p.dateModified } : {}),
    isPartOf: { "@type": "WebSite", "@id": SITE_ID, name: BRAND.name, url: abs("/") },
    publisher: { "@id": ORG_ID },
  };
}

/** Where a page sits: Home, then each step down to the page itself. */
export function breadcrumbNode(trail: readonly { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "/" }, ...trail].map((x, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: x.name,
      item: abs(x.path),
    })),
  };
}

/** One script's text. "<" is escaped so no text can close the script tag. */
export function jsonLdText(nodes: readonly object[]): string {
  return JSON.stringify({ "@context": "https://schema.org", "@graph": nodes }).replace(/</g, "\\u003c");
}
