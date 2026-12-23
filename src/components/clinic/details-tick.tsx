import { PATIENT_DETAILS } from "./format";

/** The reminder and the one tick before a case PDF can be sent. */
export function DetailsTick({ on, onChange, disabled = false }: { on: boolean; onChange: (on: boolean) => void; disabled?: boolean }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <p className="type-small">{PATIENT_DETAILS.remind}</p>
      <label className="flex min-h-11 w-fit cursor-pointer items-center gap-3">
        <input type="checkbox" checked={on} disabled={disabled} onChange={(e) => onChange(e.target.checked)} className="size-5 shrink-0 accent-[var(--link)]" />
        <span className="type-body font-semibold">{PATIENT_DETAILS.tick}</span>
      </label>
    </div>
  );
}
