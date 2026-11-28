import { describe, expect, it } from "vitest";
import { campaignSummary } from "./campaign-summary";

describe("campaignSummary", () => {
  it("says what was sent, what waits, who already had it and what failed", () => {
    const s = campaignSummary([
      { email: "a@x.co", ok: true, outcome: "sent" },
      { email: "b@x.co", ok: false, outcome: "queued" },
      { email: "c@x.co", ok: false, outcome: "skipped", reason: "Already sent today with this subject. Change the subject to send again." },
      { email: "d@x.co", ok: false, outcome: "failed", reason: "Mailbox does not exist" },
    ]);
    expect(s).toBe(
      "Sent 1. Waiting for tomorrow's allowance 1 (they go out automatically). Already sent today 1: Already sent today with this subject. Change the subject to send again. Failed 1: d@x.co (Mailbox does not exist).",
    );
  });
  it("a clean send is one short line", () => {
    expect(campaignSummary([{ email: "a@x.co", ok: true }])).toBe("Sent 1.");
  });
});
