import { mobileDisplay, telLink, waLink } from "@/lib/crm/views";
import { cn } from "@/lib/utils";

const cls = "inline-flex min-h-11 items-center font-semibold text-link underline-offset-4 outline-none hover:underline focus-visible:underline lg:pointer-fine:min-h-0";

/** What a Call and a WhatsApp button need. Null: a number nobody can ring. */
export function telOf(mobile: string | null): { tel: string; wa: string; words: string } | null {
  const tel = telLink(mobile);
  const wa = waLink(mobile);
  return tel && wa ? { tel, wa, words: mobileDisplay(mobile) ?? "" } : null;
}

/** Call, with the number written, and WhatsApp beside it. A number nobody can ring is only shown. */
export function PhoneLinks({ mobile, name, none = "No mobile", className }: { mobile: string | null; name: string; none?: string; className?: string }) {
  const tel = telLink(mobile);
  const wa = waLink(mobile);
  if (!tel || !wa) return <span className={className}>{mobile || none}</span>;
  return (
    <span className={cn("inline-flex flex-wrap items-center gap-x-4", className)}>
      <a className={cls} href={tel} aria-label={`Call ${name}, ${mobileDisplay(mobile)}`}>
        Call {mobileDisplay(mobile)}
      </a>
      <a className={cls} href={wa} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${name}`}>
        WhatsApp
      </a>
    </span>
  );
}
