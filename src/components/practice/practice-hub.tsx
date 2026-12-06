import Link from "next/link";
import { NewCasesLine } from "@/components/cases/case-mark";
import {
  ArrowRight,
  Brain,
  ClipboardCheck,
  ClipboardList,
  Gauge,
  GraduationCap,
  Languages,
  Lock,
  MessagesSquare,
  RotateCcw,
  Scale,
  Route,
  Search,
  Stethoscope,
  Timer,
  Users,
  Wand2,
  type LucideIcon,
} from "lucide-react";
import type { FeatureKey, FlagStatus } from "@/lib/flags";
import type { SurfaceState } from "@/lib/practice/practice-state";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/design-system/page-header";
import { EmptyState } from "@/components/design-system/empty-state";

/**
 * The Practice hub (plan section 8): clinical skills on real cases.
 * Four main skills at the top, then the smaller tools under two headings.
 * Each tool says what it is in one short line. Server component.
 */

type Tone = "lime" | "blue" | "ink" | "plain";
export type HubTool = { href: string; title: string; text: string; icon: LucideIcon; flag: FeatureKey; tone: Tone };

export const MAIN_TOOLS: HubTool[] = [
  { href: "/practice/daily", title: "Daily case", text: "One new patient a day. Name it in as few clues as you can.", icon: ClipboardList, flag: "learn", tone: "lime" },
  { href: "/practice/consulting-room", title: "AI patient interview", text: "Talk to a patient. Then see what you missed.", icon: Stethoscope, flag: "consulting_room", tone: "ink" },
  { href: "/practice/mse", title: "Mental state exam", text: "Describe what you see before you label it.", icon: Brain, flag: "mse", tone: "blue" },
  { href: "/practice/formulation", title: "Formulation", text: "Sort the 5Ps and write the story of the case.", icon: Wand2, flag: "formulation", tone: "lime" },
];

/*
 * Merged (Nov 2026 practice review): Two-minute clinic is a mode inside Clinic
 * detective; Weak spots opens from the Consulting Room; Landmark cases is the
 * one cases library (the raw journal-article Case library stays off).
 */
export const THINK_TOOLS: HubTool[] = [
  { href: "/practice/detective", title: "Clinic detective", text: "Name the disorder or medicine from clues.", icon: Search, flag: "learn", tone: "plain" },
  { href: "/practice/scenarios", title: "What would you do", text: "Tricky patient moments, real consequences.", icon: MessagesSquare, flag: "learn", tone: "plain" },
  { href: "/practice/terms", title: "Say it clinically", text: "Everyday words into case-sheet words.", icon: Languages, flag: "learn", tone: "plain" },
  { href: "/practice/judgment", title: "Judgment calls", text: "New facts change the odds.", icon: Gauge, flag: "judgment", tone: "plain" },
  { href: "/practice/ethics", title: "Ethics, law & referral", text: "What to do, then the law behind it.", icon: Scale, flag: "ethics", tone: "plain" },
  { href: "/practice/daily?investigate=1", title: "Investigate any case", text: "Work up any case again and set your path beside the consultant's.", icon: Route, flag: "learn", tone: "plain" },
];

export const MORE_TOOLS: HubTool[] = [
  { href: "/practice/osce", title: "OSCE stations", text: "One task, out loud, against the clock.", icon: Timer, flag: "osce", tone: "plain" },
  { href: "/practice/testing", title: "Testing Lab", text: "Give, score and report on tests.", icon: ClipboardCheck, flag: "testing_lab", tone: "plain" },
  { href: "/practice/role-play", title: "Practise with a classmate", text: "One of you is the patient.", icon: Users, flag: "peer_roleplay", tone: "plain" },
  { href: "/practice/landmark", title: "Landmark cases", text: "Famous cases: what was believed, and what held up.", icon: GraduationCap, flag: "landmark", tone: "plain" },
];

const TONE: Record<Tone, string> = {
  ink: "bg-foreground text-background",
  blue: "bg-brand text-brand-foreground",
  lime: "bg-primary text-primary-foreground",
  plain: "bg-card text-foreground",
};

const STATE_CHIP: Record<string, { label: string; className: string }> = {
  in_progress: { label: "In progress", className: "bg-card text-foreground" },
  done_today: { label: "Done today", className: "bg-status-success-bg text-status-success-fg" },
  due: { label: "Due", className: "bg-status-pending-bg text-status-pending-fg" },
};

export type ShownTool = HubTool & { locked: boolean; state?: SurfaceState };

/** Hide "off" tools; "live" ones show greyed with no link (no dead ends); blocked ones are dropped. */
export function shownTools(tools: HubTool[], flags: Record<string, FlagStatus>, states: Record<string, SurfaceState>, isBlocked: (href: string) => boolean): ShownTool[] {
  return tools.flatMap((t) => {
    const status = flags[t.flag];
    if ((status !== "live" && status !== "unlocked") || isBlocked(t.href)) return [];
    const locked = status === "live";
    return [{ ...t, locked, state: states[t.href] }];
  });
}

function Chip({ tool }: { tool: ShownTool }) {
  if (tool.locked) {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border-2 border-foreground/30 bg-card px-2 py-0.5 text-xs font-semibold text-muted-foreground">
        <Lock className="size-3" aria-hidden /> Soon
      </span>
    );
  }
  const chip = tool.state?.state ? STATE_CHIP[tool.state.state] : undefined;
  if (!chip) return null;
  return <span className={cn("shrink-0 whitespace-nowrap rounded-full border-2 border-foreground px-2 py-0.5 text-xs font-bold", chip.className)}>{chip.label}</span>;
}

/** A main skill: big, coloured, the first thing on the page. */
export function MainTile({ tool }: { tool: ShownTool }) {
  const Icon = tool.icon;
  return (
    <li className="min-w-0">
      <TileLink
        tool={tool}
        className={cn(
          "group/tile flex h-full min-w-0 flex-col gap-3 rounded-2xl border-2 border-foreground p-4 outline-none hard-shadow-sm transition-[transform,translate,scale,box-shadow] duration-fast ease-snappy hover:-translate-y-0.5 hover:hard-shadow-md focus-visible:ring-[3px] focus-visible:ring-ring/60 active:translate-y-px active:shadow-none sm:p-5",
          TONE[tool.tone],
          tool.locked && "opacity-70",
        )}
      >
        <span className="flex items-start justify-between gap-2">
          <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-xl border-2 border-foreground bg-card text-foreground">
            <Icon className="size-6 transition-transform duration-fast ease-snappy motion-safe:group-hover/tile:-rotate-6 motion-safe:group-hover/tile:scale-110" />
          </span>
          <Chip tool={tool} />
        </span>
        <span className="flex min-w-0 flex-col gap-1">
          <span className="flex items-center gap-2 text-h3 [overflow-wrap:anywhere]">
            {tool.title}
            <ArrowRight className="size-4 shrink-0 transition-transform duration-fast group-hover/tile:translate-x-0.5" aria-hidden />
          </span>
          <span className="text-sm leading-snug opacity-85 [overflow-wrap:anywhere]">{tool.text}</span>
        </span>
      </TileLink>
    </li>
  );
}

/** A smaller tool: one row, icon, name, one line. */
export function ToolRow({ tool }: { tool: ShownTool }) {
  const Icon = tool.icon;
  return (
    <li className="min-w-0">
      <TileLink
        tool={tool}
        className={cn(
          "group/row flex h-full min-h-16 min-w-0 items-center gap-3 rounded-xl border-2 border-foreground bg-card p-3 outline-none transition-[transform,translate,scale,box-shadow] duration-fast ease-snappy hover:-translate-y-0.5 hover:hard-shadow-sm focus-visible:ring-[3px] focus-visible:ring-ring/60 active:translate-y-px active:shadow-none",
          tool.locked && "opacity-70",
        )}
      >
        <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-lg border-2 border-foreground bg-background">
          <Icon className="size-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-bold leading-tight [overflow-wrap:anywhere]">{tool.title}</span>
          <span className="block text-sm leading-snug text-muted-foreground [overflow-wrap:anywhere]">{tool.text}</span>
        </span>
        <Chip tool={tool} />
      </TileLink>
    </li>
  );
}

/**
 * An open tool is a link. A tool that is coming soon is a greyed card with no
 * link, so it never opens a "Not unlocked yet" page.
 */
function TileLink({ tool, className, children }: { tool: ShownTool; className: string; children: React.ReactNode }) {
  if (tool.locked) {
    return (
      <div aria-disabled="true" className={cn(className, "pointer-events-none cursor-default shadow-none")}>
        {children}
      </div>
    );
  }
  return (
    <Link href={tool.href} className={className}>
      {children}
    </Link>
  );
}

export function ToolSection({ id, title, tools }: { id: string; title: string; tools: ShownTool[] }) {
  if (!tools.length) return null;
  return (
    <section aria-labelledby={id} className="space-y-3">
      <h2 id={id} className="text-h3">
        {title}
      </h2>
      <ul className="grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-2 xl:grid-cols-3">
        {tools.map((t) => (
          <ToolRow key={t.href} tool={t} />
        ))}
      </ul>
    </section>
  );
}

/** The whole hub (the page loads flags, states and the resume link). */
export function PracticeHubView({
  main,
  think,
  more,
  resume,
  newCases = null,
  record = { passport: false, record: false },
}: {
  main: ShownTool[];
  think: ShownTool[];
  more: ShownTool[];
  resume: { href: string; title: string } | null;
  /** "120+ new cases", only when large (src/lib/cases/hubs.ts). */
  newCases?: string | null;
  /** Footer links, shown only when their switch is on. */
  record?: { passport: boolean; record: boolean };
}) {
  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <header className="space-y-2">
        <PageHeader eyebrow="Practice" title="Clinical skills on real cases" className="pb-0" />
        <NewCasesLine label={newCases} />
        {resume ? (
          <Link href={resume.href} className="inline-flex min-h-11 max-w-full items-center gap-2 text-sm font-bold text-link underline-offset-4 hover:underline">
            <RotateCcw className="size-4 shrink-0" aria-hidden />
            <span className="min-w-0 truncate">Pick up where you left off: {resume.title}</span>
          </Link>
        ) : null}
      </header>

      {main.length ? (
        <ul aria-label="Main skills" className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
          {main.map((t) => (
            <MainTile key={t.href} tool={t} />
          ))}
        </ul>
      ) : null}

      <ToolSection id="think" title="Think like a clinician" tools={think} />
      <ToolSection id="more" title="More practice" tools={more} />

      {!main.length && !think.length && !more.length ? (
        <EmptyState compact icon={<Stethoscope className="size-6" />} title="Nothing here yet." description="Your faculty will switch tools on soon." />
      ) : null}

      {record.passport || record.record ? (
        <nav className="flex flex-wrap gap-x-5 border-t-2 border-foreground/15 pt-3 text-sm" aria-label="Your record">
          {record.passport ? (
            <Link href="/passport" className="inline-flex min-h-11 items-center font-semibold text-muted-foreground hover:text-foreground">
              Skills Passport
            </Link>
          ) : null}
          {record.record ? (
            <Link href="/record" className="inline-flex min-h-11 items-center font-semibold text-muted-foreground hover:text-foreground">
              Supervision log and check-in
            </Link>
          ) : null}
        </nav>
      ) : null}

    </div>
  );
}
