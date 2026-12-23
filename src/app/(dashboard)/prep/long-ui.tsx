import { Blocks } from "@/components/study/blocks";
import { DIFFICULTY_WORD, LEVEL_WORD, headingsOf, type LongItem } from "@/lib/prep/long";
import { placeVisuals } from "@/lib/prep/visual";
import type { Block } from "@/lib/study/types";
import type { PrepVisual } from "@/lib/prep/types";
import { cn } from "@/lib/utils";
import { PrepVisualView } from "./visual";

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

/**
 * A model answer: its blocks (headings, bullets, tables) with each diagram
 * after the heading it names, or at the end. A diagram that fails is skipped.
 */
export function LongAnswerBody({ blocks, visuals = [], owner = "" }: { blocks: Block[]; visuals?: PrepVisual[]; /** The question these pictures belong to. */ owner?: string }) {
  const at = placeVisuals(headingsOf(blocks), visuals);
  const after = new Map<number, PrepVisual[]>();
  const end: PrepVisual[] = [];
  at.forEach((h, i) => (h < 0 ? end.push(visuals[i]) : after.set(h, [...(after.get(h) ?? []), visuals[i]])));
  // Split the answer at the end of each section that has a diagram.
  const parts: { blocks: Block[]; visuals: PrepVisual[] }[] = [];
  let cur: Block[] = [];
  let h = -1;
  const close = () => {
    if (cur.length || after.get(h)?.length) parts.push({ blocks: cur, visuals: after.get(h) ?? [] });
    cur = [];
  };
  for (const b of blocks) {
    if (b.t === "h3") {
      if (after.has(h)) close();
      h++;
    }
    cur.push(b);
  }
  close();
  if (end.length) parts.push({ blocks: [], visuals: end });
  return (
    <div className="min-w-0 space-y-5 [overflow-wrap:anywhere]">
      {parts.map((p, i) => (
        <div key={i} className="min-w-0 space-y-5">
          {p.blocks.length ? <Blocks blocks={p.blocks} /> : null}
          {p.visuals.map((v, j) => (
            <PrepVisualView key={j} owner={owner} visual={v} />
          ))}
        </div>
      ))}
    </div>
  );
}
