import { cn } from "@/lib/utils";

/**
 * The achievement badge — a circular seal with a hard offset shadow, a
 * tone-coloured ring and a white centre for the icon. Reads well both at
 * list size and as a large preview in the certificate.
 */

export const BADGE_TONE: Record<string, string> = {
  lime: "bg-primary",
  blue: "bg-brand",
  ink: "bg-foreground",
  gold: "bg-primary",
  rose: "bg-brand",
};

const SIZES = {
  sm: { box: "size-10", glyph: "text-lg" },
  md: { box: "size-14", glyph: "text-2xl" },
  lg: { box: "size-20", glyph: "text-4xl" },
  xl: { box: "size-28", glyph: "text-5xl" },
} as const;

export function Badge({
  icon,
  tone,
  size = "md",
  className,
}: {
  icon: string | null;
  tone: string;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const s = SIZES[size];
  return (
    <div className={cn("relative inline-flex shrink-0", className)} aria-hidden>
      <div className="absolute inset-0 translate-x-1 translate-y-1 rounded-full bg-foreground" />
      <div className={cn("relative grid place-items-center rounded-full border-2 border-foreground p-1", BADGE_TONE[tone] ?? BADGE_TONE.lime)}>
        <div className={cn("grid place-items-center overflow-hidden rounded-full border-2 border-foreground bg-card", s.box)}>
          <span className={cn("leading-none", s.glyph)}>{icon ?? "🎓"}</span>
        </div>
      </div>
    </div>
  );
}
