import { CalendarDays, ClipboardCheck, ScanLine, Stethoscope } from "lucide-react";

import { leaves } from "@/components/clinic/format";
import { TodayBlock } from "@/components/clinic/sessions";
import { TwoWeeks } from "@/components/clinic/two-weeks";
import { PageFrame, Tile, TileGrid } from "@/components/ds";
import { HubTileGrid } from "@/components/ds/hub";
import { CANT_COME_HREF, CLINIC_ROWS } from "@/components/navigation/blocks-config";
import type { ClinicDay, ClinicToday, ClinicTodayRoundFields } from "@/lib/app-api/contract";
import { ClinicNotReady } from "../_clinic/not-ready";
import { DateTileBlock, type HomeBlocksProps } from "../dashboard/home-blocks";

/** The Clinic page in Blocks, from plain props (page.tsx loads them). */
export function ClinicView({ clinic, today, days, error }: { clinic: HomeBlocksProps["clinic"]; today: (ClinicToday & ClinicTodayRoundFields) | null; days: ClinicDay[]; error: string | null }) {
  const c = clinic && clinic !== "failed" ? clinic : null;
  const both = Boolean(c?.opd) && Boolean(c?.nextClass);
  const size = both ? 1 : 2;
  const scanNow = Boolean(c?.scan?.open);
  const live = today?.sessions.some((s) => s.status !== "cancelled" || s.required) ?? false;
  const meta: Record<string, string | undefined> = {
    [CANT_COME_HREF]: c && c.leavesLeft !== null ? `${leaves(c.leavesLeft)} left` : undefined,
    "/opd": c?.logsDue ? `${c.logsDue} to send` : c?.cases ? `${c.cases.big} done` : undefined,
    "/team": c?.team?.title,
  };
  return (
    <PageFrame title="Clinic" width="hub" className="gap-8">
      {c ? (
        <>
          {c.note ? <p className="rounded-[var(--ds-radius)] bg-[var(--tile-wash)] px-4 py-3 type-small [overflow-wrap:anywhere]">{c.note}</p> : null}
          <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-2 lg:gap-10">
          {c.opd || c.nextClass || scanNow || c.form ? (
            <TileGrid label="Next" className="lg:grid-cols-2!">
              {c.scan && scanNow ? <Tile tone="lime" size={2} art="scan" href="/attendance/scan" icon={<ScanLine />} label={c.scan.out ? "Scan out" : "Scan in"} title={c.scan.title} meta="Scan the code at the class" /> : null}
              {c.form ? <Tile tone={scanNow ? "wash" : "lime"} size={2} art="work" href="/opd?view=availability" icon={<ClipboardCheck />} label="OPD form" title={c.form.title} meta={c.form.meta} /> : null}
              {c.opd ? <DateTileBlock tone="blue" art="opd" href="/opd" icon={<Stethoscope />} label="Next OPD" size={size} t={c.opd} /> : null}
              {c.nextClass ? <DateTileBlock tone="wash" art="class" href="/schedule" icon={<CalendarDays />} label="Next class" size={size} t={{ kind: "day", ...c.nextClass, line: c.nextClass.title }} /> : null}
            </TileGrid>
          ) : null}
          {today ? <TwoWeeks days={days} today={today.date} /> : null}
          </div>
          {today && live ? <TodayBlock today={{ ...today, note: null, opd: null, nextOpd: null, prefDue: null, logsDue: 0 }} /> : null}
        </>
      ) : clinic === "failed" ? (
        <ClinicNotReady error={error ?? ""} />
      ) : (
        <p className="type-body text-muted-foreground">Nothing is planned for you yet. Your classes and OPD days show here.</p>
      )}
      <HubTileGrid rows={CLINIC_ROWS} label="Clinic pages" meta={meta} />
    </PageFrame>
  );
}
