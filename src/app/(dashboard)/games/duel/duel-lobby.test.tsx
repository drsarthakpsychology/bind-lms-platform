import { describe, expect, it, vi } from "vitest";
import { renderToString } from "react-dom/server";

vi.mock("@/lib/games/duel/server", () => ({}));
import { DuelGame } from "./duel-game";
import type { DuelProfile } from "@/lib/games/duel/server";

const profile = (over: Partial<DuelProfile>): DuelProfile => ({
  available: true, rating: 1000, rd: 200, tier: "Bronze", games: 0, wins: 0, losses: 0, draws: 0, forfeits: 0, peak: 1000, percentile: null, history: [], liveMatchId: null, ...over,
});
const render = (p: DuelProfile) => renderToString(<DuelGame serverState={null} save={async () => undefined} profile={p} offlineItems={null} />);

describe("Duel lobby", () => {
  it("has no ranked option, placeholder or rating card when ranked play is off", () => {
    const html = render(profile({ available: false }));
    expect(html).toContain("Play the bot");
    expect(html).not.toContain("A classmate");
    expect(html).not.toContain("Find a match");
    expect(html).not.toMatch(/soon/i);
    expect(html).not.toContain("Your rating");
  });

  it("is unchanged when ranked play is on", () => {
    const html = render(profile({ available: true }));
    expect(html).toContain("Play the bot");
    expect(html).toContain("A classmate");
    expect(html).toContain("Find a match");
    expect(html).toContain("Your rating");
  });
});
