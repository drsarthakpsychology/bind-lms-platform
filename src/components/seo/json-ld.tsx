import { jsonLdText } from "@/lib/seo/structured-data";

/** Facts for search engines, as one script. Build the nodes with src/lib/seo/structured-data.ts. */
export function JsonLd({ nodes }: { nodes: readonly object[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdText(nodes) }} />;
}
