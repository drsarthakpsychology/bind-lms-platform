import { FALSE_ALARM, patientDetailsMessage, type PatientDetail } from "@/lib/privacy/patient-details";
import { cn } from "@/lib/utils";

/**
 * Shown when the server refused work that seems to name a patient: what to
 * take out, and one quiet button to send it anyway as a false alarm (the
 * admin then sees a mark on it).
 */
export function DetailsFound({ found, caseNo, busy = false, onFalseAlarm, className }: { found: readonly PatientDetail[]; /** Which case's PDF, when several were sent. */ caseNo?: number; busy?: boolean; onFalseAlarm: () => void; className?: string }) {
  const say = patientDetailsMessage(found);
  if (!say) return null;
  return (
    <div className={cn("flex min-w-0 flex-col items-start gap-2 rounded-[var(--ds-radius,10px)] bg-status-alert-bg p-3 text-left text-status-alert-fg", className)}>
      <p role="alert" className="type-small font-semibold [overflow-wrap:anywhere]">
        {caseNo ? `Case ${caseNo}: ` : ""}
        {say}
      </p>
      <button
        type="button"
        disabled={busy}
        onClick={onFalseAlarm}
        className="inline-flex min-h-11 items-center rounded-[var(--ds-radius,10px)] border border-current bg-transparent px-4 type-small font-semibold outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
      >
        {FALSE_ALARM.button}
      </button>
      <p className="type-small">{FALSE_ALARM.note}</p>
    </div>
  );
}
