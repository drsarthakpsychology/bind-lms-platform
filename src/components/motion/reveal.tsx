/**
 * A block of content, shown at once. It used to fade in, which left pages
 * blank until the script arrived; it is a plain element now and needs no script.
 */
export function Reveal({
  children,
  className,
  as: Tag = "div",
}: {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "section" | "li" | "span";
  /** Kept for the places that still pass it. */
  delay?: number;
}) {
  return <Tag className={className}>{children}</Tag>;
}
