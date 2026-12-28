/**
 * The end of the course in the app: the one page record, my requests (letter,
 * printed certificate, my data), and the admin's part with the letter to edit.
 */
import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";
import * as Sharing from "expo-sharing";
import * as React from "react";

import { mock } from "@/api/mock/server";
import { api, session } from "@/auth";
import { AdminCourseRequestsScreen, CourseLetterScreen } from "@/course-end/admin";
import { readAdmin, readMine, readRecord } from "@/course-end/api";
import { setCourseEndMock } from "@/course-end/mock";
import { RecordScreen } from "@/course-end/record";
import { RequestsScreen } from "@/course-end/requests";
import { recordLines } from "@/course-end/words";
import { ToastHost } from "@/ds/toast";
import { pathFromLink } from "@/nav/targets";
import { render } from "./utils";

jest.mock("expo-file-system", () => {
  class File {
    uri: string;
    exists = false;
    constructor(...parts: string[]) {
      this.uri = parts.join("/");
    }
    create() {}
    write() {}
    delete() {}
  }
  return { File, Paths: { cache: "cache" } };
});
jest.mock("expo-sharing", () => ({ shareAsync: jest.fn(async () => undefined) }));
(useLocalSearchParams as jest.Mock).mockReturnValue({ id: "cr1" });
afterAll(() => (useLocalSearchParams as jest.Mock).mockReturnValue({}));

const wf = (fn: () => void) => waitFor(fn, { timeout: 8000 });
const find = (id: string) => screen.findByTestId(id, {}, { timeout: 8000 });
jest.setTimeout(30_000);
const page = (ui: React.ReactElement) => render(<>{ui}<ToastHost /></>);
const signIn = async (email: string) => {
  await session.boot();
  if (session.store.get().phase !== "visitor" && session.store.get().phase !== "loading") await session.signOut();
  await session.signIn(email, "pw");
  await session.choosePin("2580");
};

describe("readers", () => {
  it("an odd answer never breaks and never shows a made-up number", () => {
    expect(recordLines(readRecord(null))).toEqual([]);
    expect(readMine({ items: [{}, { id: "a", kind: "odd", status: "odd" }] }).items).toHaveLength(1);
    expect(readAdmin(null)).toMatchObject({ ready: false, waiting: [] });
  });
  it("a notice's link opens the right screen", () => {
    expect(pathFromLink("https://vibhapsychology.com/me/requests")).toBe("/requests");
    expect(pathFromLink("https://vibhapsychology.com/me/record")).toBe("/record");
    expect(pathFromLink("https://vibhapsychology.com/admin/credentials/requests")).toBe("/admin/course-requests");
  });
});

describe("student", () => {
  beforeAll(() => signIn("ananya@example.com"));
  beforeEach(() => mock.reset());
  afterEach(() => jest.restoreAllMocks());

  it("the record shows the 8 with the extra beside it, and opens as a PDF", async () => {
    await page(<RecordScreen />);
    await wf(() => expect(screen.getByText("6 of 8 + 2 extra")).toBeTruthy());
    await fireEvent.press(await find("record-pdf"));
    await wf(() => expect(Sharing.shareAsync).toHaveBeenCalledWith(expect.stringContaining("vibha-record.pdf"), { mimeType: "application/pdf" }));
  });
  it("asks for a letter: says what is missing, sends once, then shows it waiting", async () => {
    const post = jest.spyOn(api, "post");
    await page(<RequestsScreen />);
    await fireEvent.press(await find("ask-letter"));
    await fireEvent.press(await find("ask-next"));
    await wf(() => expect(screen.getAllByText("Please fill this in.")).toHaveLength(2));
    expect(post).not.toHaveBeenCalled();
    await fireEvent.changeText(screen.getByTestId("ask-purpose"), "A master's course");
    await fireEvent.changeText(screen.getByTestId("ask-addressed_to"), "The admissions office");
    await fireEvent.press(screen.getByTestId("ask-next"));
    await fireEvent.changeText(screen.getByTestId("ask-about"), "I liked the OPD days.");
    await fireEvent.press(screen.getByTestId("ask-next"));
    await fireEvent.press(screen.getByTestId("ask-next"));
    await fireEvent.press(await find("ask-done-go"));
    await wf(() => expect(screen.getByText("Waiting")).toBeTruthy());
    expect(post).toHaveBeenCalledTimes(1);
    expect(post.mock.calls[0]![1]).toEqual({ kind: "letter", purpose: "A master's course", addressedTo: "The admissions office", neededBy: null, about: "I liked the OPD days.", clientId: expect.stringMatching(/^cr-/) });
  });
  it("collecting the certificate: one screen, the tap never sends by itself", async () => {
    const post = jest.spyOn(api, "post");
    await page(<RequestsScreen />);
    await fireEvent.press(await find("ask-certificate"));
    await fireEvent.press(await find("ask-delivery-collect"));
    await new Promise((r) => setTimeout(r, 400));
    expect(post).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByTestId("ask-next"));
    await wf(() => expect(post).toHaveBeenCalledWith("/me/requests", { kind: "certificate", delivery: "collect", clientId: expect.stringMatching(/^cr-/) }));
  });
  it("is calm before the database step", async () => {
    setCourseEndMock({ ready: false });
    await page(<RequestsScreen />);
    expect(await find("requests-off")).toBeTruthy();
  });
});

describe("admin", () => {
  beforeAll(() => signIn("admin@example.com"));
  beforeEach(() => mock.reset());
  afterEach(() => jest.restoreAllMocks());

  it("approves with one tap, and declining needs a reason", async () => {
    const post = jest.spyOn(api, "post");
    await page(<AdminCourseRequestsScreen />);
    await fireEvent.press(await find("cr-cr1-decline"));
    await fireEvent.press(await find("cr-decline-go"));
    expect(post).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByTestId("cr-cr1-approve"));
    await wf(() => expect(screen.getByTestId("cr-cr1-letter")).toBeTruthy());
    expect(post).toHaveBeenCalledWith("/admin/course-requests/decide", { id: "cr1", decision: "approve" });
  });
  it("a certificate to post shows its address, then goes printed and posted", async () => {
    await page(<AdminCourseRequestsScreen />);
    expect(await find("cr-cr2-address")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("cr-cr2-printed"));
    await fireEvent.press(await find("cr-cr2-posted"));
    await wf(() => expect(screen.getByTestId("cr-done-toggle")).toBeTruthy());
  });
  it("a letter starts as the internship letter, the recommendation is a choice, and a blank stops the PDF", async () => {
    await page(<CourseLetterScreen />);
    expect((await find("letter-body")).props.value).toContain("Hours: [Write the hours]");
    await fireEvent.press(screen.getByTestId("letter-kind-recommendation"));
    expect(screen.getByTestId("letter-body").props.value).toContain("I recommend");
    await fireEvent.press(screen.getByTestId("letter-kind-internship"));
    await fireEvent.press(screen.getByTestId("letter-save"));
    await wf(() => expect(screen.queryByTestId("letter-save")).toBeNull());
    expect(screen.queryByTestId("letter-pdf")).toBeNull();
  });
  it("the letter is saved before its PDF opens", async () => {
    await page(<CourseLetterScreen />);
    await fireEvent.changeText(await find("letter-body"), "Dear committee, Rohan worked well.");
    expect(screen.queryByTestId("letter-pdf")).toBeNull();
    await fireEvent.press(screen.getByTestId("letter-save"));
    expect(await find("letter-pdf")).toBeTruthy();
  });
});
