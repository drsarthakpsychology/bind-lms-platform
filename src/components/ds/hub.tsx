import { cn } from "@/lib/utils";
import { Award, BarChart3, Medal, Bell, BookOpen, ClipboardCheck, Gamepad2, Layers, MessageCircleQuestion, NotebookPen, Pill, Play, Route, Settings, Sparkles, Stethoscope, Sun, Target, Trophy, CalendarDays, CalendarX2, ScanLine, FileUp, Users, type LucideIcon } from "lucide-react";
import type { HubGroup } from "@/components/navigation/v2-config";
import { Row, RowList, Section, Tile, TileBones, TileGrid, TileProgress, tileCols } from "./index";
import type { ArtKind } from "./tile-art";

/** Icons for hub rows (server side; the client nav has its own map). */
export const HUB_ICONS: Record<string, LucideIcon> = {
  play: Play,
  bookOpen: BookOpen,
  notebook: NotebookPen,
  layers: Layers,
  sun: Sun,
  stethoscope: Stethoscope,
  gamepad: Gamepad2,
  target: Target,
  sparkles: Sparkles,
  clipboardCheck: ClipboardCheck,
  chart: BarChart3,
  route: Route,
  award: Award,
  medal: Medal,
  trophy: Trophy,
  doubt: MessageCircleQuestion,
  bell: Bell,
  settings: Settings,
  pill: Pill,
  calendar: CalendarDays,
  calendarOff: CalendarX2,
  scan: ScanLine,
  fileUp: FileUp,
  users: Users,
};

/** A hub screen's body: each group a heading over hairline rows. */
export function HubGroups({ groups }: { groups: HubGroup[] }) {
  return (
    <>
      {groups.map((g, i) => (
        <Section key={g.title} id={g.title.toLowerCase().replace(/\W+/g, "-")} title={g.title} n={groups.length > 1 ? i + 1 : undefined}>
          <RowList>
            {g.rows.map((r) => {
              const Icon = HUB_ICONS[r.icon] ?? BookOpen;
              return <Row key={r.href} href={r.href} icon={<Icon />} title={r.label} external={r.external} />;
            })}
          </RowList>
        </Section>
      ))}
    </>
  );
}

/** The picture of each page that sits on a hub (Learn, Practise, Clinic). A page without one keeps its icon. */
const HUB_ART: Record<string, ArtKind> = {
  "/courses": "lectures",
  "/assignments": "work",
  "/study": "study",
  "/study/notes": "notes",
  "/practice/daily": "daily",
  "/practice": "cases",
  "/games": "games",
  "/prep": "target",
  "/prep/smart": "spark",
  "/prep/mock": "mock",
  "/schedule": "schedule",
  "/opd": "folder",
  "/opd?view=papers": "folder",
  "/leave": "away",
  "/team": "team",
  "/attendance": "attendance",
  "/progress": "chart",
  "/achievements": "award",
};
const hubArt = (href: string): ArtKind | undefined => HUB_ART[href] ?? (href.startsWith("/courses/") ? "lectures" : undefined);

/** One tile per page: its picture and its name. `first` puts the one to start with on top, wide and blue. The odd one out takes the full row. */
export function HubTileGrid({ rows, label, meta = {}, first, className }: { rows: HubGroup["rows"]; label?: string; className?: string; /** A quiet line under a tile, by address. */ meta?: Record<string, string | undefined>; first?: boolean }) {
  const rest = first ? rows.length - 1 : rows.length;
  const cells = rows.length + (first ? 1 : 0) + (rest % 2);
  return (
    <TileGrid label={label} className={cn(tileCols(cells), className)}>
      {rows.map((r, i) => {
        const Icon = HUB_ICONS[r.icon] ?? BookOpen;
        const art = hubArt(r.href);
        const lead = Boolean(first) && i === 0;
        const wide = lead || (rest % 2 === 1 && i === rows.length - 1);
        return <Tile key={r.href} tone={lead ? "blue" : "plain"} size={wide ? 2 : 1} href={r.href} external={r.external} art={art} icon={art ? undefined : <Icon />} title={r.label} meta={meta[r.href]} className="ds-tile-hub" />;
      })}
    </TileGrid>
  );
}

/** The shape of a hub while it loads: its title is known, so it is there at once, then one soft tile for each page. */
export function HubTilesLoading({ title, wide = 0, tiles = 4 }: { title: string; /** Full-width tiles on top. */ wide?: number; tiles?: number }) {
  return (
    <div role="status" aria-label="Loading" aria-busy="true" className="mx-auto flex w-full min-w-0 max-w-5xl flex-col gap-[var(--ds-section)] px-1 sm:px-0">
      <p aria-hidden className="type-h1">{title}</p>
      <TileBones sizes={[...Array<2>(wide).fill(2), ...Array<1>(tiles).fill(1)]} />
    </div>
  );
}

/** Medicines: looked up more than anything else, so it stands beside what is next. */
export function MedicinesTile() {
  return <Tile tone="blue" art="medicine" size={2} href="/practice/medicines" title="Medicines" meta="Uses, dose, side effects and warnings" className="ds-tile-hub" />;
}

/** Carry on: the same next step and the same colour as on Today. */
export function ContinueTile({ step, progress }: { step: { eyebrow: string; title: string; href: string; meta?: string | null }; progress?: { pct: number; label: string } | null }) {
  const pct = progress && progress.pct > 0 ? progress : null;
  return (
    <Tile tone="lime" size={2} art="play" href={step.href} label={step.eyebrow} title={step.title} meta={step.meta || undefined}>
      {pct ? <TileProgress pct={pct.pct} label={pct.label} /> : null}
    </Tile>
  );
}
