"use client";

import { ChevronDown, SquarePlus } from "lucide-react";
import { useDevice, type Device } from "@/lib/device";

type Phone = "iphone" | "android";

/** The steps, for this phone. An iPhone can only do it from its own browser page, never from inside another app. */
export function homeSteps(phone: Phone, inApp: boolean): string[] {
  const steps =
    phone === "iphone"
      ? ["Press the Share button (a square with an arrow up). If you do not see it, press the three dots first.", "Scroll down and press Add to Home Screen.", "Press Add.", "Open VIBHA from the new icon and sign in once."]
      : ["Press the three dots at the top right.", "Press Add to Home screen, or Install app.", "Press Install or Add.", "Open VIBHA from the new icon."];
  return inApp ? [`Open this page in ${phone === "iphone" ? "Safari" : "Chrome"} first.`, ...steps] : steps;
}

/** Just the steps, for a page about the app. */
export function HomeSteps({ phone }: { phone: Phone }) {
  const inApp = useDevice()?.inApp ?? false;
  return (
    <ol className="list-decimal space-y-1.5 pl-5 type-body text-foreground">
      {homeSteps(phone, inApp).map((s) => (
        <li key={s}>{s}</li>
      ))}
    </ol>
  );
}

const phoneOf = (d: Device | null): Phone | null => (d && !d.installed && d.kind !== "computer" ? d.kind : null);

/** One quiet row in Me that opens to the steps. Not there on a computer, or once VIBHA is on the Home Screen. */
export function AddToHomeRow() {
  const phone = phoneOf(useDevice());
  if (!phone) return null;
  return (
    <li>
      <details className="group/home">
        <summary className="-mx-2 flex min-h-14 cursor-pointer list-none items-center gap-4 rounded-lg px-2 py-2 outline-none hover:bg-[var(--ds-tint)] focus-visible:ring-2 focus-visible:ring-ring active:bg-[var(--ds-tint)] [&::-webkit-details-marker]:hidden">
          <span aria-hidden className="grid size-6 shrink-0 place-items-center">
            <SquarePlus className="size-5" />
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="type-body font-semibold">Put VIBHA on your Home Screen</span>
            <span className="type-small text-muted-foreground">Opens like an app, with one tap</span>
          </span>
          <ChevronDown aria-hidden className="size-5 shrink-0 text-muted-foreground transition-transform duration-[var(--ds-state)] group-open/home:rotate-180 motion-reduce:transition-none" />
        </summary>
        <div className="pt-1 pb-4 pl-10">
          <HomeSteps phone={phone} />
        </div>
      </details>
    </li>
  );
}
