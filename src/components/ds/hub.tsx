import { Award, BarChart3, Medal, Bell, BookOpen, ClipboardCheck, Gamepad2, Layers, MessageCircleQuestion, NotebookPen, Pill, Play, Route, Settings, Sparkles, Stethoscope, Sun, Target, Trophy, CalendarDays, CalendarX2, ScanLine, FileUp, Users, type LucideIcon } from "lucide-react";
import type { HubGroup } from "@/components/navigation/v2-config";
import { Row, RowList, Section, Tile, TileGrid } from "./index";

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

/** Tiles that fill their row on a phone (two across) and on a wide screen, whatever the number. */
const WIDE: Record<number, string> = { 1: "lg:grid-cols-2!", 2: "lg:grid-cols-2!", 5: "lg:grid-cols-3!", 6: "lg:grid-cols-3!" };

/** One tile per page: a big icon and its name. The odd one out takes the full row. */
export function HubTileGrid({ rows, label, meta = {}, first }: { rows: HubGroup["rows"]; label?: string; /** A quiet line under a tile, by address. */ meta?: Record<string, string | undefined>; /** The first tile in blue: the one to start with. */ first?: boolean }) {
  return (
    <TileGrid label={label} className={WIDE[rows.length]}>
      {rows.map((r, i) => {
        const Icon = HUB_ICONS[r.icon] ?? BookOpen;
        return <Tile key={r.href} tone={first && i === 0 ? "blue" : "plain"} size={rows.length % 2 && i === rows.length - 1 ? 2 : 1} href={r.href} external={r.external} icon={<Icon />} title={r.label} meta={meta[r.href]} className="ds-tile-hub" />;
      })}
    </TileGrid>
  );
}

/** A hub screen's body in Blocks: each group a heading over tiles. */
export function HubTiles({ groups, startWithFirst = false }: { groups: HubGroup[]; startWithFirst?: boolean }) {
  return (
    <>
      {groups.map((g, i) => (
        <Section key={g.title} id={g.title.toLowerCase().replace(/\W+/g, "-")} title={g.title}>
          <HubTileGrid rows={g.rows} label={g.title} first={startWithFirst && i === 0} />
        </Section>
      ))}
    </>
  );
}
