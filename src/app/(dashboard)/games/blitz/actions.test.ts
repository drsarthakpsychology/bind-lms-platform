import { describe, expect, it, vi, beforeEach } from "vitest";

const h = vi.hoisted(() => ({ start: vi.fn(async () => ({ ok: true })) }));
vi.mock("@/lib/games/server", () => ({ currentPlayer: async () => ({ id: "u1" }) }));
vi.mock("@/lib/games/blitz/server", () => ({ startRun: h.start, answerRun: vi.fn(), finishRun: vi.fn() }));

import { startBlitz } from "./actions";

describe("startBlitz picture support", () => {
  beforeEach(() => h.start.mockClear());
  it("deals picture questions only when the client says it shows them", async () => {
    await startBlitz({ pictures: true });
    expect(h.start).toHaveBeenLastCalledWith("u1", { pictures: true });
    // Older app builds send no arguments.
    await startBlitz();
    expect(h.start).toHaveBeenLastCalledWith("u1", { pictures: false });
    await startBlitz({ pictures: "yes" } as never);
    expect(h.start).toHaveBeenLastCalledWith("u1", { pictures: false });
  });
});
