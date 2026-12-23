/**
 * OPD preferences must be filled (students on the OPD list): the student's own
 * availability form over the tabs, no close and the back button does nothing,
 * plain words for what is missing, gone the moment the save works. An older
 * server (404) shows nothing. Also the OPD list words and readers.
 */
import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import * as React from "react";

import { ApiFailure } from "@/api/errors";
import { mock } from "@/api/mock/server";
import { api, session } from "@/auth";
import { OpdMustFill } from "@/clinic/must-fill";
import { filledNotListed, listResultLine, missingLine, MUST_FILL, nameMatches, parseEmails, prefsSummaryLine, readListResult, readPrefsCheck } from "@/clinic/opd-list";
import { prefsUndo } from "@/clinic/admin/opd-prefs";
import { readBoardRow } from "@/clinic/plan";
import { AVAIL_WORDS } from "@/clinic/screens/availability";
import { FORM_WORDS } from "@/clinic/away-cal";
import { render } from "./utils";

const wf = (fn: () => void) => waitFor(fn, { timeout: 8000 });
jest.setTimeout(30_000);

beforeAll(async () => {
  await session.boot();
  if (session.store.get().phase !== "visitor" && session.store.get().phase !== "loading") await session.signOut();
  await session.signIn("ananya@example.com", "pw");
  await session.choosePin("2580");
});
beforeEach(() => mock.reset());
afterEach(() => jest.restoreAllMocks());

/** The server says mustFill; the OPD page lets the student set length and time. */
function serverSays(must: boolean | "404", over: Record<string, unknown> = {}) {
  const real = api.get.bind(api);
  jest.spyOn(api, "get").mockImplementation((async (path: string, ...rest: unknown[]) => {
    if (path === "/clinic/opd/prefs-check") {
      if (must === "404") throw new ApiFailure("not_found", "Not found", 404);
      return { mustFill: must, cohortId: "c1", missing: must ? ["shift"] : [] };
    }
    const out = (await (real as (...a: unknown[]) => Promise<unknown>)(path, ...rest)) as Record<string, unknown>;
    if (path === "/clinic/opd" && out.plan) {
      const plan = out.plan as { availability: Record<string, unknown> };
      plan.availability = { ...plan.availability, canEditDetails: true, durationKey: null, durationWeeks: null, shift: null, ...over };
    }
    return out;
  }) as typeof api.get);
}

describe("OPD preferences pop-up (app)", () => {
  it("shows the form over the tabs, says what is missing, and has no close", async () => {
    serverSays(true);
    await render(<OpdMustFill />);
    await wf(() => expect(screen.getByTestId("opd-must-fill")).toBeTruthy());
    expect(screen.getByText(MUST_FILL.title)).toBeTruthy();
    expect(screen.getByTestId("opd-must-fill-line").props.children).toContain("Still needed: morning or evening.");
    expect(screen.queryByText(/later|skip/i)).toBeNull();
    expect(screen.getByTestId("opd-must-fill-sign-out")).toBeTruthy();
  });
  it("the back button does not close it", async () => {
    serverSays(true);
    await render(<OpdMustFill />);
    await wf(() => expect(screen.getByTestId("opd-must-fill")).toBeTruthy());
    const modal = screen.getByTestId("opd-must-fill-modal");
    expect(typeof modal.props.onRequestClose).toBe("function");
    modal.props.onRequestClose();
    expect(screen.getByTestId("opd-must-fill")).toBeTruthy();
  });
  /** A save that worked answers what the server would: the OPD page, or the round answer. */
  const okPut = () => jest.spyOn(api, "put").mockImplementation((async (path: string) => api.get(path === "/clinic/opd/round/pref" ? "/clinic/opd/round" : "/clinic/opd")) as typeof api.put);
  /** Next through the rest (ticking days that suit when asked), then Submit. */
  const finish = async () => {
    for (let i = 0; i < 4 && !screen.queryByTestId("opd-form-submit"); i++) {
      for (const t of screen.queryAllByTestId(/^opd-form-weekdays-\d$/).slice(0, 2)) await fireEvent.press(t);
      await fireEvent.press(screen.getByTestId("opd-form-next"));
    }
    await fireEvent.press(screen.getByTestId("opd-form-submit"));
  };
  it("the one form, a step at a time: Next says what is missing; Submit at the end closes it", async () => {
    serverSays(true);
    const put = okPut();
    await render(<OpdMustFill />);
    await wf(() => expect(screen.getByTestId("opd-form-next")).toBeTruthy());
    // Back and Next are pinned under the form.
    expect(screen.getByTestId("opd-must-fill-save-bar")).toBeTruthy();
    expect(screen.getByTestId("opd-form-step-line").props.children).toMatch(/^Step 1 of [3-6]$/);
    await fireEvent.press(screen.getByTestId("opd-form-next"));
    await wf(() => expect(screen.getByTestId("opd-form-gap").props.children).toBe(AVAIL_WORDS.pickTime));
    await fireEvent.press(screen.getByTestId("pref-time-morning"));
    await fireEvent.press(screen.getByTestId("opd-form-next"));
    await wf(() => expect(screen.getByTestId("opd-form-step-dates")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("opd-form-next"));
    await wf(() => expect(screen.getByTestId("opd-form-gap").props.children).toBe(FORM_WORDS.needAway));
    await fireEvent(screen.getByTestId("opd-form-all-days"), "onChange", true);
    expect(put).not.toHaveBeenCalled();
    expect(screen.getByTestId("opd-must-fill")).toBeTruthy();
    await finish();
    await wf(() => expect(put).toHaveBeenCalledWith("/clinic/opd/availability", expect.objectContaining({ shift: "morning" })));
    await wf(() => expect(screen.queryByTestId("opd-must-fill")).toBeNull());
  });
  it("in the pop-up: morning or evening first, then the calendar; a marked day is saved with the time", async () => {
    serverSays(true);
    const put = okPut();
    await render(<OpdMustFill />);
    await fireEvent.press(await screen.findByTestId("pref-time-evening", {}, { timeout: 8000 }));
    await fireEvent.press(screen.getByTestId("opd-form-next"));
    const days = await screen.findAllByTestId(/^opd-form-away-\d{4}-\d{2}-\d{2}$/, {}, { timeout: 8000 });
    const d = String(days[0]!.props.testID).slice(-10);
    await fireEvent.press(days[0]!);
    await finish();
    await wf(() => expect(put).toHaveBeenCalledWith("/clinic/opd/availability", expect.objectContaining({ shift: "evening", away: expect.arrayContaining([d]) })));
  });
  it("Problem filling this? sends the admin a private note through Doubts, subject filled in", async () => {
    serverSays(true);
    const post = jest.spyOn(api, "post").mockResolvedValue({ id: "d1" } as never);
    await render(<OpdMustFill />);
    await wf(() => expect(screen.getByTestId("opd-tell-admin-open")).toBeTruthy());
    await fireEvent.press(screen.getByTestId("opd-tell-admin-open"));
    await fireEvent.changeText(screen.getByTestId("opd-tell-admin-text"), "The calendar does not show my dates");
    await fireEvent.press(screen.getByTestId("opd-tell-admin-send"));
    await wf(() => expect(post).toHaveBeenCalledWith("/doubts", expect.objectContaining({ title: "OPD form problem", body: "The calendar does not show my dates", markAs: "complaint" })));
  });
  it("before the admin sets the OPD dates: nothing shows, even if asked", async () => {
    serverSays(true, { datesSet: false, openDates: [] });
    await render(<OpdMustFill />);
    await new Promise((r) => setTimeout(r, 300));
    expect(screen.queryByTestId("opd-must-fill")).toBeNull();
  });
  it("not asked, or an older server: nothing shows", async () => {
    serverSays(false);
    await render(<OpdMustFill />);
    await new Promise((r) => setTimeout(r, 200));
    expect(screen.queryByTestId("opd-must-fill")).toBeNull();
    jest.restoreAllMocks();
    serverSays("404");
    await render(<OpdMustFill />);
    await new Promise((r) => setTimeout(r, 200));
    expect(screen.queryByTestId("opd-must-fill")).toBeNull();
  });
});

describe("OPD list words and readers", () => {
  it("reads the check safely", () => {
    expect(readPrefsCheck({ mustFill: true, cohortId: "c", missing: ["shift", "nope"] })).toEqual({ mustFill: true, cohortId: "c", missing: ["shift"] });
    expect(readPrefsCheck(null)).toEqual({ mustFill: false, cohortId: null, missing: [] });
    expect(missingLine(["durationWeeks"])).toBe("Still needed: how many weeks your internship is.");
  });
  it("pasted emails and the result line, as on the website", () => {
    expect(parseEmails("A@x.com, b@y.org\na@x.com nope")).toEqual({ emails: ["a@x.com", "b@y.org"], bad: ["nope"] });
    expect(listResultLine({ changed: 23, notFound: ["a@b.com"], notInCohort: [] }, true)).toBe("Added 23. Not found: a@b.com (no account).");
    expect(readListResult({ changed: 2, notFound: ["x@y.com"] })).toMatchObject({ changed: 2, notFound: ["x@y.com"], notInCohort: [] });
    expect(prefsSummaryLine({ onList: 3, filled: 1, waiting: 2 })).toBe("On the OPD list: 3. Filled: 1. Waiting: 2.");
    expect(nameMatches(" cohort 2", "Cohort 2")).toBe(true);
  });
  it("board rows keep prefs and the list; an older server sends neither", () => {
    const base = { userId: "u", name: "A", roll: null, status: "active", priority: "normal", duration: null, shift: null, startDate: null, endDate: null, cases: {}, next: null, papers: {}, lists: [], note: null };
    expect(readBoardRow({ ...base, prefs: "waiting", onList: true })).toMatchObject({ prefs: "waiting", onList: true });
    const old = readBoardRow(base)!;
    expect("prefs" in old).toBe(false);
    expect(filledNotListed([{ onList: null, prefs: "filled" as const }, { onList: true, prefs: "filled" as const }])).toHaveLength(1);
  });
  it("Undo of a clear puts back length, weeks and time", () => {
    expect(prefsUndo({ duration: { key: "other", weeks: 6, label: "6 weeks" }, shift: "both" })).toEqual({ durationKey: "other", durationWeeks: 6, shift: "both" });
    expect(prefsUndo({ duration: null, shift: null })).toBeNull();
  });
});
