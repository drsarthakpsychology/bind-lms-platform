/** The helpline, beside anything in the Lab that mentions suicide. Same number and words as the free pages. */
export function SupportLine() {
  return (
    <p className="rounded-[var(--ds-radius)] bg-[var(--ds-tint)] px-4 py-3 type-small">
      Need to talk to someone right now? Call{" "}
      <a href="tel:14416" className="font-semibold text-link underline underline-offset-4">
        Tele-MANAS 14416
      </a>
      . Free, private, day and night. In danger, call{" "}
      <a href="tel:112" className="font-semibold text-link underline underline-offset-4">
        112
      </a>
      .
    </p>
  );
}
