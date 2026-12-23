import { cn } from "@/lib/utils";

/**
 * A plain line and the same thing in clinical words, always together: the
 * plain one first, then how it reads in a case sheet. Moving from one to the
 * other is what is being learnt, so neither is ever hidden.
 */
export function BothLines({ plain, sheet, className }: { plain: string; sheet: string; className?: string }) {
  const same = plain.replace(/\s+/g, " ").trim().toLowerCase() === sheet.replace(/\s+/g, " ").trim().toLowerCase();
  return (
    <>
      <span className={cn("block", className)}>{plain || sheet}</span>
      {plain && sheet && !same ? (
        <span className="mt-1 block text-sm font-normal">
          <span className="font-semibold">In a case sheet:</span> {sheet}
        </span>
      ) : null}
    </>
  );
}
