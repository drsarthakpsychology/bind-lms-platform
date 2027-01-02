import Link from "next/link";
import { FoldMark } from "@/components/front/icons";
import { Head } from "@/components/front/parts";
import type { Heading, Policy } from "@/lib/policies";

/**
 * One policy in the look of the public website: its name on the blue sign,
 * the lists beside the text on a laptop and folded above it on a phone. The
 * lists are plain links, so they work without a script.
 */
export function PolicyLayout({ policies, current, headings, children }: { policies: Policy[]; current: Policy; headings: Heading[]; children: React.ReactNode }) {
  return (
    <div className="print-links">
      <Head path="/policies" word={<Link href="/policies" prefetch={false} className="l-up">Policies</Link>} title={current.meta.title} answer={<small>Last updated: {current.meta.lastUpdated}</small>} />
      <div className="p-part" id="policies-top">
        <div className="l-side">
          {/* A short policy has nothing to jump to. */}
          {headings.length > 1 ? (
            <Fold title="On this page">
              {headings.map((h) => <li key={h.id}><a href={`#${h.id}`}>{h.text}</a></li>)}
            </Fold>
          ) : null}
          <Fold title="All policies">
            {policies.map((p) => <li key={p.meta.slug}><a href={`/policies/${p.meta.slug}`} aria-current={p.meta.slug === current.meta.slug ? "page" : undefined}>{p.meta.title}</a></li>)}
          </Fold>
        </div>
        <article className="p-body l-body">
          <div className="l-text">{children}</div>
          <a className="p-go" href="#policies-top">Back to top</a>
        </article>
      </div>
    </div>
  );
}

const Fold = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <details className="p-fold">
    <summary><span>{title}</span><FoldMark /></summary>
    <nav aria-label={title}><ul>{children}</ul></nav>
  </details>
);
