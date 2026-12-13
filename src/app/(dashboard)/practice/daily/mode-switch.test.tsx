import { describe, expect, it, vi } from "vitest";
import { renderToString } from "react-dom/server";

vi.mock("./actions", () => ({ dailyMove: vi.fn(), dailyRest: vi.fn(), flagAiCaseAction: vi.fn(), nextAiCase: vi.fn(), nextPractice: vi.fn() }));
import { AI_CASE_LABEL } from "@/lib/ai-cases/types";
import { ModeSwitch } from "./daily-game";

describe("Daily case tabs", () => {
  it("leaves the AI tab out when the AI service is off", () => {
    const html = renderToString(<ModeSwitch tab="daily" onPick={() => {}} aiOn={false} />);
    expect(html).not.toContain(AI_CASE_LABEL);
    expect(html).not.toMatch(/soon/i);
    expect(html.match(/role="tab"/g)?.length).toBe(2);
    expect(html).toContain("grid-cols-2");
  });

  it("shows three tabs, with no Soon tag, when the AI service is on", () => {
    const html = renderToString(<ModeSwitch tab="daily" onPick={() => {}} aiOn />);
    expect(html).toContain(AI_CASE_LABEL);
    expect(html).not.toMatch(/soon/i);
    expect(html.match(/role="tab"/g)?.length).toBe(3);
    expect(html).toContain("grid-cols-3");
  });
});
