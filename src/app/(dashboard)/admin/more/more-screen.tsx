import { Activity, Award, BarChart3, BookOpen, CalendarDays, CalendarX2, ClipboardCheck, ClipboardList, FileCheck, Flag, Gauge, HeartPulse, Home, Inbox, KeyRound, Languages, Layers, Mail, Medal, MessageCircleQuestion, Mic, NotebookPen, Pill, Play, Radar, ScanLine, Settings, ShieldCheck, Sparkles, Stethoscope, Target, ToggleLeft, UserRound, UserX, Users, Wrench, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { adminMoreGroups } from "@/components/navigation/admin-places";
import { PageFrame, Row, RowList, Section } from "@/components/ds";
import { MeDisplayRows } from "../../me/me-controls";
import { MoreAccountRows } from "./more-controls";

const ICONS: Record<string, LucideIcon> = {
  inbox: Inbox, users: Users, radar: Radar, fileCheck: FileCheck, bookOpen: BookOpen, clipboardCheck: ClipboardCheck, clipboardList: ClipboardList, award: Award, medal: Medal,
  gauge: Gauge, settings: Settings, calendar: CalendarDays, calendarOff: CalendarX2, userX: UserX, activity: Activity, home: Home, mail: Mail, doubt: MessageCircleQuestion,
  shieldCheck: ShieldCheck, toggle: ToggleLeft, layers: Layers, user: UserRound, key: KeyRound, heartPulse: HeartPulse, stethoscope: Stethoscope, scan: ScanLine, play: Play,
  chart: BarChart3, wrench: Wrench, sparkles: Sparkles, pill: Pill, mic: Mic, flag: Flag, target: Target, languages: Languages, notebook: NotebookPen,
};

/** The More screen itself (plain props, so it renders in tests and the fixture harness). */
export function AdminMoreScreen({ email, viewOnly, waiting }: { email: string | null; viewOnly: boolean; /** What waits behind a place, by its address. */ waiting?: Record<string, ReactNode> }) {
  const initial = ((email ?? "A").trim()[0] ?? "A").toUpperCase();
  return (
    <PageFrame area="admin">
      <header className="flex min-w-0 items-center gap-4">
        <span aria-hidden className="grid size-14 shrink-0 place-items-center rounded-full bg-brand type-h2 text-brand-foreground">
          {initial}
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="type-h2">More</h1>
          {email ? <p className="type-small text-muted-foreground [overflow-wrap:anywhere]">{email}</p> : null}
          <p className="type-caption text-muted-foreground">{viewOnly ? "View Admin" : "Admin"}</p>
        </div>
      </header>
      {adminMoreGroups(viewOnly).map((g) => (
        <Section key={g.title} id={g.title.toLowerCase().replace(/[^a-z]+/g, "-")} title={g.title}>
          <RowList>
            {g.rows.map((r) => {
              const Icon = ICONS[r.icon] ?? BookOpen;
              return <Row key={r.href} href={r.href} icon={<Icon />} title={r.label} meta={<>{waiting?.[r.href]}{r.hint}</>} />;
            })}
          </RowList>
        </Section>
      ))}

      <Section id="display" title="Display">
        <MeDisplayRows student={false} />
      </Section>

      <Section id="account" title="Account">
        <MoreAccountRows />
      </Section>
    </PageFrame>
  );
}
