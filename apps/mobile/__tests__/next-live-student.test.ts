import { notificationDetailView } from "@/api/adapt-core";
import { ApiFailure } from "@/api/errors";
import { api } from "@/auth";
import { dayCalls, orNotYet, readInfo, readLife, readReflections, tapId } from "@/next/api/day";
import { readExtras } from "@/next/api/clinic";

/** The live server before and after its database steps: a part that is not ready is not there, and never a fault. */
describe("the student's day on the live server", () => {
  it("not found, not switched on and ready: false all read as not there; a real fault stays a fault", async () => {
    const no = (code: "not_found" | "unavailable" | "server_error", status: number) => () => Promise.reject(new ApiFailure(code, "x", status));
    for (const read of [readLife, readInfo, readReflections, readExtras]) {
      expect((await orNotYet<{ ready: boolean }>(no("not_found", 404), read)).ready).toBe(false);
      expect((await orNotYet<{ ready: boolean }>(no("unavailable", 503), read)).ready).toBe(false);
    }
    await expect(orNotYet(no("server_error", 500), readLife)).rejects.toThrow();
    // The day itself is known before the taps are: who comes with me, the time, and no buttons.
    const early = readLife({ v: 1, ready: false, today: "2026-12-28", day: { date: "2026-12-28", batch: "morning", start: "11:00", end: "13:00", reached: null, left: null, late: null, question: null, partners: [{ name: "A B", reachedAt: null, late: null, phone: null }, { name: null }] } });
    expect(early).toMatchObject({ ready: false, day: { start: "11:00", sessionId: null, partners: [{ name: "A B" }] } });
  });
  it("opening the call is told to the server with a name it takes", async () => {
    const post = jest.spyOn(api, "post").mockResolvedValue({} as never);
    await dayCalls.joined("s1");
    expect(post).toHaveBeenCalledWith("/clinic/sessions/s1/online", { action: "join", attemptId: expect.stringMatching(/^[A-Za-z0-9_-]{8,64}$/) });
    expect(tapId()).not.toBe(tapId());
    post.mockRestore();
  });
  it("a notice asks for 'I have read it' only when the server says so", () => {
    expect(notificationDetailView({ id: "n1" }).haveRead).toBeUndefined();
    expect(notificationDetailView({ id: "n1", haveRead: { asked: true, at: null } }).haveRead).toEqual({ asked: true, at: null });
  });
});
