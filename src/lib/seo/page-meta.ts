import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";

/**
 * Title, description, address and share card for one public page.
 *
 * Next.js replaces the whole `openGraph` object when a page sets its own, so a
 * page that set only a title lost the share picture, and a page that set
 * nothing was shared under the school's name instead of its own. Every public
 * page uses this, so each link shows its own words and always a picture.
 */
export const SHARE_IMAGE = {
  url: "/opengraph-image.png",
  width: 1200,
  height: 630,
  alt: "VIBHA School of Psychology, practical training and supervised internship in Ahmedabad and online",
} as const;

export function publicPageMeta(p: {
  title: string;
  /** True when the title is already complete and must not get " · VIBHA" added. */
  absolute?: boolean;
  description: string;
  /** The page's own path, such as "/free". */
  path: string;
}): Metadata {
  return {
    title: p.absolute ? { absolute: p.title } : p.title,
    description: p.description,
    robots: { index: true, follow: true },
    alternates: { canonical: p.path },
    openGraph: {
      title: p.title,
      description: p.description,
      url: p.path,
      siteName: BRAND.name,
      locale: "en_IN",
      type: "website",
      images: [{ ...SHARE_IMAGE }],
    },
    twitter: { card: "summary_large_image", title: p.title, description: p.description, images: [{ ...SHARE_IMAGE }] },
  };
}
