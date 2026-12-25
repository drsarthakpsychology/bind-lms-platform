import { ChevronDown } from "lucide-react";

import { PDF_HOW } from "@/lib/clinic/opd-day";

/** "How to make a PDF": closed under Add PDF, a few steps for each kind of phone. */
export function PdfHowTo() {
  return (
    <details className="group/how min-w-0">
      <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 type-small font-semibold text-link outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
        {PDF_HOW.title}
        <ChevronDown aria-hidden className="size-4 transition-transform group-open/how:rotate-180 motion-reduce:transition-none" />
      </summary>
      <div className="grid min-w-0 gap-4 pb-2 sm:grid-cols-2">
        {PDF_HOW.phones.map((p) => (
          <div key={p.name} className="flex min-w-0 flex-col gap-1">
            <h3 className="type-small font-bold">{p.name}</h3>
            <ol className="flex list-decimal flex-col gap-1 pl-5 type-small">
              {p.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </details>
  );
}
