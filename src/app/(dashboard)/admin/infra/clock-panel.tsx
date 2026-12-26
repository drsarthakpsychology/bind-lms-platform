import { Section, StatusWord } from "@/components/ds";
import { clockLine, type ClockState } from "@/lib/ops/clock";

const WORD: Record<ClockState["state"], { label: string; tone: "good" | "alert" | "quiet" }> = {
  ok: { label: "Working", tone: "good" },
  late: { label: "Stopped", tone: "alert" },
  off: { label: "Off", tone: "alert" },
  unknown: { label: "Could not check", tone: "quiet" },
};

/** /admin/infra, "Reminders": one line that says whether the exact clock still calls (src/lib/ops/clock.ts). */
export function ClockPanel({ clock }: { clock: ClockState }) {
  return (
    <Section id="reminder-clock" title="Reminders">
      <p className="flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 type-body">
        <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{clockLine(clock)}</span>
        <StatusWord tone={WORD[clock.state].tone}>{WORD[clock.state].label}</StatusWord>
      </p>
    </Section>
  );
}
