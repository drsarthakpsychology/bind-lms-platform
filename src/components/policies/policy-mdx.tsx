import { headingSlug } from "@/lib/policies";

/**
 * The rules for the legal text. Headings get the anchor the deep links rely on
 * (`/policies/refund#2-3-...`); every table lies in a box that scrolls, so no
 * policy breaks a phone. All else is plain HTML in the letters of the website
 * (src/components/front/styles/plain.ts).
 *
 * Deliberately NOT "use client": drawn on the server with MDXRemote.
 */
function PolicyHeading({ level, children }: { level: 2 | 3; children?: React.ReactNode }) {
  const text = String(children ?? "").trim();
  const id = headingSlug(text);
  const Tag = level === 2 ? "h2" : "h3";
  return (
    <Tag id={id}>
      {children}
      <a href={`#${id}`} aria-label={`Link to this section: ${text}`}>#</a>
    </Tag>
  );
}

export const policyMdxComponents = {
  h2: (props: { children?: React.ReactNode }) => <PolicyHeading level={2} {...props} />,
  h3: (props: { children?: React.ReactNode }) => <PolicyHeading level={3} {...props} />,
  table: (props: React.TableHTMLAttributes<HTMLTableElement>) => (
    <div className="l-table" role="region" tabIndex={0} aria-label="Policy table: scroll horizontally if needed"><table {...props} /></div>
  ),
} as const;
