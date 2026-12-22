import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { Blocks } from "@/components/study/blocks";
import { Rich } from "@/components/study/rich";
import { DIFFICULTY_WORD, LEVEL_WORD, headingsOf, type LongItem } from "@/lib/prep/long";
import { placeVisuals } from "@/lib/prep/visual";
import type { Block } from "@/lib/study/types";
import type { PrepVisual } from "@/lib/prep/types";
import { cn } from "@/lib/utils";
import { PrepVisualView } from "./visual";
import { segmentGroup, segmentItem } from "@/components/design-system/segment";

const chip = "inline-flex items-center rounded-full border-2 border-foreground/70 px-2 py-0.5 text-xs font-bold";

/** Marks, difficulty, Study level and source as small tags (words, never colour alone). */
export function LongMeta({ item, className }: { item: Pick<LongItem, "marks" | "difficulty" | "level" | "source">; className?: string }) {
  return (
    <span className={cn("flex flex-wrap items-center gap-1.5", className)}>
      <span className={cn(chip, "bg-card font-mono")}>{item.marks} marks</span>
      <span className={chip}>{DIFFICULTY_WORD[item.difficulty]}</span>
      {item.level ? <span className={cn(chip, "border-dashed")}>{LEVEL_WORD[item.level]}</span> : null}
      {item.source === "study" ? <span className={cn(chip, "border-dashed text-muted-foreground")}>From Study</span> : null}
    </span>
  );
}

/** "Questions" and "Long answers" on a subject page: two links styled as tabs. */
export function SubjectTabs({ subject, active, counts }: { subject: string; active: "bank" | "long"; counts: { bank: number; long: number } }) {
  const tab = (on: boolean) => segmentItem(on, "flex-1 gap-2");
  return (
    <nav aria-label="Practice type" className={cn(segmentGroup, "flex w-full")}>
      <Link href={`/prep/${subject}`} aria-current={active === "bank" ? "page" : undefined} className={tab(active === "bank")}>
        Questions{counts.bank >= 100 ? <span className="font-mono text-xs opacity-80">{Math.floor(counts.bank / 100) * 100}+</span> : null}
      </Link>
      <Link href={`/prep/${subject}?tab=long`} aria-current={active === "long" ? "page" : undefined} className={tab(active === "long")}>
        Long answers{counts.long >= 100 ? <span className="font-mono text-xs opacity-80">{Math.floor(counts.long / 100) * 100}+</span> : null}
      </Link>
    </nav>
  );
}

/**
 * A model answer: its blocks (headings, bullets, tables) with each diagram
 * after the heading it names, or at the end. A diagram that fails is skipped.
 * A long answer has six to nine headings: the first is open and the rest open
 * on a tap, so the shape of the answer is seen before its detail.
 */
export function LongAnswerBody({ blocks, visuals = [] }: { blocks: Block[]; visuals?: PrepVisual[] }) {
  const at = placeVisuals(headingsOf(blocks), visuals);
  // One part for the lines before any heading (h = -1), then one for each heading.
  const parts: { heading: string | null; blocks: Block[]; visuals: PrepVisual[] }[] = [{ heading: null, blocks: [], visuals: [] }];
  for (const b of blocks) {
    if (b.t === "h3") parts.push({ heading: b.text, blocks: [], visuals: [] });
    else parts[parts.length - 1].blocks.push(b);
  }
  const end: PrepVisual[] = [];
  at.forEach((h, i) => (h < 0 || !parts[h + 1] ? end.push(visuals[i]) : parts[h + 1].visuals.push(visuals[i])));
  const body = (p: { blocks: Block[]; visuals: PrepVisual[] }) => (
    <div className="min-w-0 space-y-5">
      {p.blocks.length ? <Blocks blocks={p.blocks} /> : null}
      {p.visuals.map((v, j) => (
        <PrepVisualView key={j} visual={v} />
      ))}
    </div>
  );
  return (
    <div className="min-w-0 space-y-5 [overflow-wrap:anywhere]">
      {parts[0].blocks.length ? body(parts[0]) : null}
      {parts.length > 1 ? (
        <div className="divide-y divide-foreground/15 border-y border-foreground/15">
          {parts.slice(1).map((p, i) => (
            <details key={i} open={i === 0} className="group">
              <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 py-2 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60 [&::-webkit-details-marker]:hidden">
                <h3 className="min-w-0 flex-1 text-lg leading-snug font-bold">
                  <Rich text={p.heading ?? ""} />
                </h3>
                <ChevronDown className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden />
              </summary>
              <div className="pb-5">{body(p)}</div>
            </details>
          ))}
        </div>
      ) : null}
      {end.length ? body({ blocks: [], visuals: end }) : null}
    </div>
  );
}
