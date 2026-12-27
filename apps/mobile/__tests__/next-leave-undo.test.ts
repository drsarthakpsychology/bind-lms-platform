/** Leave pressed by mistake: 5 minutes to undo it, on the card and with or without internet. */
import type { ClinicSession } from "@/clinic/contract";
import { netStore } from "@/api/online";
import { queryClient } from "@/api/queries";
import { api } from "@/auth";
import { toast } from "@/lib/toast";
import { deck, leftNow, sessionFace, sessionThing, todayTitle } from "@/next/day/logic";
import type { Now } from "@/next/day/now";
import { leaveSession, undoLeave } from "@/next/day/taps";

const OUT = "2026-12-28T06:30:00.000Z"; // 12 pm
const now = (min: number): Now => ({ ms: Date.parse(OUT) + min * 60_000, today: "2026-12-28", minute: 720 + min });
const s = (mine: Partial<NonNullable<ClinicSession["mine"]>>) => ({ id: "s1", date: "2026-12-28", start: "11:00", end: "13:00", kind: "class", title: "Mood", place: "Room 2", link: null, compulsory: true, status: "scheduled", note: null, cohortIds: [], batch: null, mine: { state: "done", inAt: "2026-12-28T05:32:00.000Z", outAt: OUT, late: false, leaveAt: null, ...mine } }) as unknown as ClinicSession;
const until = new Date(Date.parse(OUT) + 5 * 60_000).toISOString();

describe("the card", () => {
  const t = sessionThing(s({ leaveUndoUntil: until }), "left", []);
  it("stays in front with Undo for 5 minutes, then it is over", () => {
    expect(leftNow(t, now(4))).toBe(true);
    expect(deck([t], now(4))[0]).toBe(t);
    expect(todayTitle(t, [t], now(4))).toBe("You have left the session");
    expect(sessionFace(t, now(4)).facts[0]).toMatchObject({ undo: "session", text: "By mistake? You can undo it until 12:05 pm" });
    expect(leftNow(t, now(5))).toBe(false);
    expect(sessionFace(t, now(5)).facts.some((f) => f.undo)).toBe(false);
  });
  it("a scan out has no Undo", () => {
    expect(sessionFace(sessionThing(s({}), "left", []), now(1)).facts.some((f) => f.undo)).toBe(false);
  });
});

describe("the press", () => {
  const mine = () => queryClient.getQueryData<{ sessions: ClinicSession[] }>(["clinic", "today"])!.sessions[0]!.mine;
  let post: jest.SpyInstance;
  beforeEach(() => {
    queryClient.clear();
    queryClient.setQueryData(["clinic", "today"], { sessions: [s({ state: "in", outAt: null })] });
    post = jest.spyOn(api, "post").mockResolvedValue({ sessionId: "s1", inAt: "", outAt: null, message: "" } as never);
    jest.spyOn(toast, "show").mockImplementation(() => undefined as never);
  });
  afterEach(() => {
    netStore.set({ offline: false, hard: false });
    jest.restoreAllMocks();
  });

  it("goes out, and Undo goes after it", async () => {
    leaveSession("s1", "Travel");
    expect(mine()).toMatchObject({ state: "done", leaveUndoUntil: expect.any(String) });
    await new Promise((r) => setTimeout(r, 20));
    await undoLeave("s1");
    expect(post.mock.calls.map((c) => c[0])).toEqual(["/clinic/sessions/s1/leave", "/clinic/sessions/s1/leave/undo"]);
    expect(mine()).toMatchObject({ state: "in", outAt: null });
  });

  it("without internet: the press never leaves the phone, also not later", async () => {
    netStore.set({ offline: true, hard: true });
    leaveSession("s1", "Travel");
    await new Promise((r) => setTimeout(r, 0));
    await undoLeave("s1");
    expect(mine()).toMatchObject({ state: "in", outAt: null });
    netStore.set({ offline: false, hard: false });
    await queryClient.resumePausedMutations();
    expect(post).not.toHaveBeenCalled();
  });

  it("the server says it is too late: the screen says why and keeps the leaving", async () => {
    leaveSession("s1", "Travel");
    await new Promise((r) => setTimeout(r, 20));
    post.mockRejectedValueOnce(new Error("no"));
    await undoLeave("s1");
    expect(toast.show).toHaveBeenCalled();
    expect(mine()).toMatchObject({ state: "done" });
  });
});
