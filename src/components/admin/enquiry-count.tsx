import { badgeText } from "@/app/(dashboard)/admin/inbox/logic";
import { TOP_BAR_COUNT } from "@/components/navigation/icon-button";
import { newEnquiryCount } from "@/lib/crm/new-enquiries";
import { cn } from "@/lib/utils";

/** The menu: how many enquiries nobody has dealt with (streams in behind a Suspense fallback). The words are for screen readers, through `id`. */
export async function EnquiryBadge({ id }: { id: string }) {
  const n = await newEnquiryCount();
  const text = badgeText(n ?? 0);
  return text ? (
    <span className={cn(TOP_BAR_COUNT, "top-1 right-1")}>
      <span aria-hidden>{text}</span>
      <span id={id} className="sr-only">
        {n === 1 ? "1 new enquiry" : `${n} new enquiries`}
      </span>
    </span>
  ) : null;
}

/** The More screen on a phone: the same number in words. */
export async function EnquiryLine() {
  const n = await newEnquiryCount();
  if (n === 0) return null;
  return <b className="block">{n === null ? "New enquiries could not be counted" : n === 1 ? "1 new enquiry" : `${n} new enquiries`}</b>;
}
