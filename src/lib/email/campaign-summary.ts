/**
 * The one line an admin reads after sending a campaign: what went, what
 * waits for tomorrow's allowance, who already had it, and what failed (with
 * why). Pure, so tested.
 */
export type CampaignOutcome = { email: string; ok: boolean; outcome?: "sent" | "queued" | "failed" | "skipped"; reason?: string };

export function campaignSummary(results: readonly CampaignOutcome[]): string {
  const of = (k: string) => results.filter((r) => (r.outcome ?? (r.ok ? "sent" : "failed")) === k);
  const sent = of("sent");
  const waiting = of("queued");
  const skipped = of("skipped");
  const failed = of("failed");
  const parts = [`Sent ${sent.length}.`];
  if (waiting.length) parts.push(`Waiting for tomorrow's allowance ${waiting.length} (they go out automatically).`);
  if (skipped.length) {
    const reasons = [...new Set(skipped.map((s) => s.reason).filter(Boolean))];
    parts.push(`Already sent today ${skipped.length}${reasons.length ? `: ${reasons.join(" ")}` : "."}`);
  }
  if (failed.length) {
    const shown = failed.slice(0, 3).map((f) => `${f.email} (${f.reason ?? "send failed"})`);
    parts.push(`Failed ${failed.length}: ${shown.join(", ")}${failed.length > 3 ? ", and more in Failed emails" : ""}.`);
  }
  return parts.join(" ");
}
