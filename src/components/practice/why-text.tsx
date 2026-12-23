import * as React from "react";
import { ChevronDown } from "lucide-react";
import type { Why } from "@/lib/prep/why";

/** Up to this many words the rest of an explanation simply follows; longer than this it waits behind "More". */
const SHOWN = 25;

function More({ text }: { text: string }) {
  if (!text) return null;
  if (text.split(/\s+/).length <= SHOWN) return <p className="text-foreground">{text}</p>;
  return (
    <details className="group text-foreground">
      <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1 font-bold underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60 [&::-webkit-details-marker]:hidden">
        More <ChevronDown className="size-4 transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden />
      </summary>
      <p>{text}</p>
    </details>
  );
}

/** Why the right answer is right, then what the student picked, then the rest. */
export function WhyText({ why, explanation, picked }: { why?: Why; explanation: string; /** The words of the wrong option they chose. */ picked: string | null }) {
  if (!why) return <p className="whitespace-pre-line text-foreground">{explanation}</p>;
  return (
    <>
      <p className="text-foreground">{why.right}</p>
      {picked && why.picked ? (
        <div className="border-l-2 border-current pl-3 text-foreground">
          <p className="font-semibold">You picked: {picked}</p>
          <p>{why.picked}</p>
        </div>
      ) : null}
      <More text={why.rest} />
    </>
  );
}

export type MissedQuestion = { id: string; stem: string; yours: string; right: string; why?: Why; explanation: string };

/** The questions missed in a set, at its end: your answer, the right one and the one reason. */
export function LookAgain({ missed }: { missed: MissedQuestion[] }) {
  if (!missed.length) return null;
  return (
    <section aria-labelledby="look-again" className="space-y-1">
      <h2 id="look-again" className="text-lg font-bold">
        Look again
      </h2>
      <ul className="divide-y divide-foreground/15 border-y border-foreground/15">
        {missed.map((m) => (
          <li key={m.id} className="space-y-1 py-3 [overflow-wrap:anywhere]">
            <p className="text-sm text-muted-foreground">{m.stem}</p>
            <p className="font-bold">{m.right}</p>
            <p className="text-sm">You picked: {m.yours}</p>
            <p className="text-sm">{m.why?.right ?? m.explanation}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
