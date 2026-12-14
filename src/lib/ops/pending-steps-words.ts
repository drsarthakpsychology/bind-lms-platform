/**
 * Plain words for the "Database updates" panel (src/lib/ops/pending-steps.ts),
 * kept apart from the server check so the website panel and tests can use
 * them anywhere. The app keeps a copy in apps/mobile/src/admin/ops.ts.
 */
import type { PendingStepView } from "./pending-steps";

/** The one line over the list (app and website). Pure, so it is tested. */
export function stepsSummary(steps: readonly Pick<PendingStepView, "state" | "canCheck">[]): string {
  const waiting = steps.filter((s) => s.state === "waiting").length;
  const failed = steps.filter((s) => s.state === "unknown" && s.canCheck).length;
  const unseen = steps.filter((s) => !s.canCheck).length;
  const parts: string[] = [];
  if (waiting) parts.push(`${waiting} ${waiting === 1 ? "update is" : "updates are"} waiting to be pasted. The parts they turn on stay off until then.`);
  if (failed) parts.push(`${failed === 1 ? "One update" : "Some updates"} could not be checked just now.`);
  if (unseen) parts.push(`${unseen === 1 ? "One update" : `${unseen} updates`} cannot be checked from here.`);
  return parts.length ? parts.join(" ") : "Every update is in. Nothing is waiting.";
}
