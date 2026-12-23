import { BackOrHome } from "@/components/navigation/back-forward";
import { Compass } from "lucide-react";

export const dynamic = "force-dynamic";

/**
 * Where an old link to a switched-off tool lands. It never names the tool and
 * never says it is coming: off means no trace. Nothing in the menus leads here.
 */
export default function NotAvailablePage() {
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <Compass className="mx-auto size-10 text-muted-foreground" aria-hidden />
      <h1 className="mt-4 text-h1">Nothing here</h1>
      <p className="mt-2 text-small text-muted-foreground">This page is not in use. Go back to carry on.</p>
      <BackOrHome className="mt-6 inline-flex min-h-11 cursor-pointer items-center rounded-md border-2 border-border bg-primary px-4 py-2 text-small font-semibold text-primary-foreground hard-shadow-sm transition-transform active:translate-y-px" />
    </div>
  );
}
