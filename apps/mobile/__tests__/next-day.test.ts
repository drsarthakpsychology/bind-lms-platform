import { netStore } from "@/api/online";
import { opdStep } from "@/next/day/logic";
import { paperStore, sendPack, type Pack } from "@/next/day/send";
import { sendVisit } from "@/clinic/visit-upload";
import { ApiFailure } from "@/api/errors";

jest.mock("@/clinic/visit-upload", () => ({ ...jest.requireActual("@/clinic/visit-upload"), sendVisit: jest.fn() }));
jest.mock("@/auth", () => {
  const real = jest.requireActual("@/auth");
  real.session.hasTokens = () => true;
  return real;
});
const send = sendVisit as jest.MockedFunction<typeof sendVisit>;
const pack = (): Pack => ({ id: "a1", date: "2026-12-28", files: [{ key: "k", name: "Case 4.pdf", paperId: "p1" }], state: "draft", share: 0, error: null, found: null, falseAlarm: false });
const settle = () => new Promise((r) => setTimeout(r, 0));

describe("case papers never get lost", () => {
  beforeEach(() => {
    send.mockReset();
    netStore.set({ offline: false });
    paperStore.set({ packs: { a1: pack() }, arrived: null });
  });
  it("waits without internet, goes by itself when it is back, and leaves the phone only after the yes", async () => {
    netStore.set({ offline: true });
    sendPack("a1");
    await settle();
    expect(send).not.toHaveBeenCalled();
    expect(paperStore.get().packs.a1?.state).toBe("wait");
    send.mockResolvedValue({ assignmentId: "a1" } as never);
    netStore.set({ offline: false });
    await settle();
    await settle();
    expect(send).toHaveBeenCalledTimes(1);
    expect(paperStore.get().packs.a1).toBeUndefined();
    expect(paperStore.get().arrived).toEqual({ id: "a1", cases: 1 });
  });
  it("keeps the files and says why when the server says no", async () => {
    send.mockRejectedValue(new ApiFailure("bad_request", "This is not a PDF.", 400));
    sendPack("a1");
    await settle();
    expect(paperStore.get().packs.a1).toMatchObject({ state: "stopped", error: "This is not a PDF.", files: [{ name: "Case 4.pdf" }] });
  });
  it("two taps on Send go out once", async () => {
    send.mockReturnValue(new Promise(() => undefined));
    sendPack("a1");
    sendPack("a1");
    await settle();
    expect(send).toHaveBeenCalledTimes(1);
  });
});

describe("where an OPD day stands", () => {
  const now = { ms: 0, today: "2026-12-28", minute: 600 };
  const base = { date: "2026-12-28", start: "11:00", end: "13:00", cancelled: false, leave: null, visit: null, sent: null, pack: null, life: null, taps: true, write: 0, packed: false, onWay: false };
  it("asks for papers once it is over, also when nobody tapped", () => {
    expect(opdStep(base, now)).toBe("ready");
    expect(opdStep({ ...base, packed: true }, now)).toBe("way");
    expect(opdStep(base, { ...now, minute: 800 })).toBe("papers");
  });
  it("papers with Kavya ask for the reflection, papers sent back ask again", () => {
    expect(opdStep({ ...base, sent: { state: "waiting" } as never, write: 1 }, now)).toBe("write");
    expect(opdStep({ ...base, sent: { state: "accepted" } as never }, now)).toBe("done");
    expect(opdStep({ ...base, sent: { state: "sent_back" } as never }, now)).toBe("back");
  });
  it("papers the server refused are never shown as sent", () => {
    const stopped = { ...pack(), state: "stopped" as const };
    expect(opdStep({ ...base, pack: stopped, sent: { state: "waiting" } as never }, now)).toBe("papers");
    expect(opdStep({ ...base, pack: stopped, sent: { state: "sent_back" } as never }, now)).toBe("back");
    expect(opdStep({ ...base, pack: stopped, sent: { state: "accepted" } as never }, now)).toBe("done");
  });
});
