import { ApiFailure } from "@/api/errors";
import { dailyMoveOrReload, isStaleMove, STALE_MOVE } from "@/practise/cases/daily-move";
import { play } from "@/practise/api";

jest.mock("@/practise/api", () => ({ play: jest.fn() }));
const playMock = play as jest.Mock;

describe("Daily case: a move refused as stale", () => {
  beforeEach(() => playMock.mockReset());

  it("loads the case again for the screen, and still shows the error", async () => {
    const fresh = { ok: true, view: { caseId: "c1" } };
    playMock.mockRejectedValueOnce(new ApiFailure("bad_request", STALE_MOVE, 400)).mockResolvedValueOnce(fresh);
    const reload = jest.fn();
    await expect(dailyMoveOrReload({ mode: "practice", caseId: "c1", action: { t: "clue" }, format: "workup" }, reload)).rejects.toThrow(STALE_MOVE);
    expect(playMock).toHaveBeenNthCalledWith(1, "daily", "move", { mode: "practice", caseId: "c1", action: { t: "clue" }, format: "workup" });
    // The reload is a plain load: no action.
    expect(playMock).toHaveBeenNthCalledWith(2, "daily", "move", { mode: "practice", caseId: "c1", format: "workup" });
    expect(reload).toHaveBeenCalledWith(fresh);
  });

  it("other errors do not reload", async () => {
    playMock.mockRejectedValueOnce(new ApiFailure("bad_request", "That move isn't allowed.", 400));
    const reload = jest.fn();
    await expect(dailyMoveOrReload({ mode: "daily", action: { t: "giveup" } }, reload)).rejects.toThrow();
    expect(playMock).toHaveBeenCalledTimes(1);
    expect(reload).not.toHaveBeenCalled();
    expect(isStaleMove(new ApiFailure("network", STALE_MOVE))).toBe(false);
  });
});
