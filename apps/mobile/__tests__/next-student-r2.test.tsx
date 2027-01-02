/** The student's side of the phone, second round: missed sessions, fixed titles, forgot password, ask for a call. */
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";
import * as React from "react";

let mockParams: Record<string, string> = {};
jest.mock("expo-router", () => ({ ...jest.requireActual("expo-router"), router: { push: jest.fn(), navigate: jest.fn(), setParams: jest.fn(), back: jest.fn(), replace: jest.fn(), dismissTo: jest.fn(), canGoBack: () => true }, useNavigation: () => ({ setOptions: jest.fn(), addListener: () => () => undefined }), usePathname: () => "/", useSegments: () => [], useIsFocused: () => true, useFocusEffect: () => undefined, useLocalSearchParams: () => mockParams }));
jest.mock("@/lib/open", () => ({ ...jest.requireActual("@/lib/open"), openLink: jest.fn(async () => undefined) }));

import { router } from "expo-router";
import { ApiFailure } from "@/api/errors";
import { doubtListView } from "@/api/adapt-learn";
import { api } from "@/auth";
import type { ClinicSession } from "@/clinic/contract";
import { attendance, session } from "@/clinic/safe";
import { openLink } from "@/lib/open";
import { MissedButton } from "@/next/day/missed";
import { latestMiss, sessionPhase, sessionThing, todayNews, type Phase } from "@/next/day/logic";
import { PapersBox } from "@/next/day/papers-box";
import { Forgot } from "@/next/gates/forgot";
import { typedEmail } from "@/next/gates/typed-email";
import { AboveHost, SwipeDeck, T, TitleBar } from "@/next/kit";
import { Rules } from "@/next/learn/ask-here";
import { MessagePage } from "@/next/me/help";
import { RequestPage } from "@/next/me/visitor";
import { render } from "./utils";

const NOW = { ms: 0, today: "2026-12-28", minute: 800 };
const raw = (id: string, date: string, over: object = {}) => ({ id, date, start: "11:00", end: "12:30", kind: "class", title: "Mood", compulsory: true, status: "scheduled", required: true, open: false, my: { status: "absent", inAt: null, outAt: null, late: false, mark: "absent" }, ...over });
const thing = (id: string, date: string, phase: Phase, start = "11:00") => sessionThing({ ...(session(raw(id, date)) as ClinicSession), start }, phase, []);

beforeEach(() => {
  mockParams = {};
  jest.clearAllMocks();
});
afterEach(() => jest.restoreAllMocks());

describe("a missed session", () => {
  it("opens its own recording when one is linked, else all lectures", async () => {
    const s = session(raw("s1", "2026-12-27", { recordingLessonId: "les-7" }));
    await render(<MissedButton recording={s.recording} />);
    await fireEvent.press(screen.getByTestId("missed-recording"));
    expect((router.push as jest.Mock).mock.calls[0][0]).toBe("/lecture/les-7");
    await screen.unmount();
    await render(<MissedButton recording={session(raw("s1", "2026-12-27")).recording} />);
    expect(screen.getByText("All lectures")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("missed-lectures"));
    expect((router.push as jest.Mock).mock.lastCall[0]).toBe("/lectures");
  });
  it("the list of sessions of long ago knows the recording too", () => {
    expect(attendance({ summary: {}, sessions: [raw("s1", "2026-10-01", { recordingLessonId: "les-7" })] }).rows[0]).toMatchObject({ state: "missed", recording: "les-7" });
  });
  it("Today names the newest one for a week, never an OPD day", () => {
    const rows = attendance({ summary: {}, sessions: [raw("old", "2026-12-10"), raw("a", "2026-12-24"), raw("b", "2026-12-26"), raw("o", "2026-12-27", { kind: "opd_morning", assigned: true })] }).rows;
    expect(latestMiss(rows, [], NOW)?.id).toBe("b");
    expect(latestMiss(rows, [thing("c", "2026-12-28", "missed")], NOW)?.id).toBe("c");
    expect(latestMiss(rows.filter((r) => r.sessionId === "old"), [], NOW)).toBeNull();
  });
  it("only a class they had to come to is missed, as on the website", () => {
    const off = { required: false, my: { status: "not_required", inAt: null, outAt: null } };
    const phase = (over: object, date = "2026-12-27") => sessionPhase(session(raw("x", date, over)), NOW);
    expect(phase({})).toBe("missed");
    expect(phase({ ...off, compulsory: false })).toBe("over"); // optional
    expect(phase(off)).toBe("over"); // before their first day
    expect(phase({ required: false })).toBe("over");
    expect(phase({ ...off, compulsory: false }, "2026-12-29")).toBe("before");
    expect(phase({ required: undefined })).toBe("missed"); // an older server
    const rows = attendance({ summary: {}, sessions: [raw("o", "2026-12-27", { required: false }), raw("m", "2026-12-25")] }).rows;
    expect(latestMiss(rows, [sessionThing(session(raw("x", "2026-12-28", off)), "over", [])], NOW)?.id).toBe("m");
  });
  it("the message about it names the session already", async () => {
    mockParams = { about: "session", what: "Mood, Sunday 27 Dec at 11 am" };
    const post = jest.spyOn(api, "post").mockResolvedValue({ id: "d" } as never);
    await render(<MessagePage />);
    expect(screen.getByTestId("message-text").props.value).toBe("I was in this session: Mood, Sunday 27 Dec at 11 am. ");
    expect(post).not.toHaveBeenCalled();
  });
});

describe("one line of news under Today", () => {
  it("is empty when the card says it, and tells what the card can not", () => {
    const a = thing("a", "2026-12-28", "before");
    const b = thing("b", "2026-12-28", "before", "17:00");
    const later = thing("c", "2026-12-29", "before");
    expect(todayNews(a, [a, later], NOW)).toBe("");
    expect(todayNews(a, [a, b], NOW)).toBe("1 of 2 today");
    expect(todayNews(later, [later], NOW)).toBe("Nothing today");
    expect(todayNews(later, [thing("m", "2026-12-28", "missed"), later], NOW)).toBe("Nothing more today");
    expect(todayNews(null, [], NOW)).toBe("");
  });
});

it("the next card shows its name on a plain edge", async () => {
  await render(<SwipeDeck items={["a", "b"]} keyOf={(x) => x} row={(x) => <T>{x}</T>} edge={(x) => `Card ${x} tomorrow`} />);
  expect(screen.getByText("Card b tomorrow", { includeHiddenElements: true })).toBeTruthy();
});

describe("forgot password", () => {
  const go = async (email: string) => {
    await render(<Forgot />);
    await fireEvent.changeText(screen.getByTestId("forgot-email"), email);
    await fireEvent.press(screen.getByTestId("forgot-send"));
  };
  it("asks for an email first", async () => {
    const post = jest.spyOn(api, "post");
    await go("riya");
    expect(screen.getByText("That does not look like an email address.")).toBeTruthy();
    expect(post).not.toHaveBeenCalled();
  });
  it("sends it in the body, and says the same whether the email is known or not", async () => {
    for (const mailed of [true, null]) {
      const post = jest.spyOn(api, "post").mockResolvedValue({ ok: true, mailed } as never);
      await go(" Riya@Example.com ");
      await waitFor(() => expect(screen.getByText("If this email is with us, the link is on its way. Look in spam too.")).toBeTruthy());
      expect(post).toHaveBeenCalledWith("/auth/forgot", { email: "riya@example.com" }, { auth: false });
      expect(screen.getByText("WhatsApp to Kavya")).toBeTruthy();
      await screen.unmount();
    }
  });
  it("without mail, or on a server without the door, WhatsApp is the way", async () => {
    for (const answer of [() => Promise.resolve({ ok: true, mailed: false }), () => Promise.reject(new ApiFailure("not_found", "Not found", 404))]) {
      jest.spyOn(api, "post").mockImplementation(answer as never);
      await go("riya@example.com");
      await waitFor(() => expect(screen.getByText("Write to Kavya")).toBeTruthy());
      expect(screen.queryByTestId("forgot-email")).toBeNull();
      await fireEvent.press(screen.getByTestId("forgot-write"));
      expect(openLink).toHaveBeenLastCalledWith(expect.stringContaining("wa.me"));
      await screen.unmount();
    }
  });
  it("another fault says so and keeps the email", async () => {
    jest.spyOn(api, "post").mockRejectedValue(new ApiFailure("rate_limited", "Too many", 429));
    await go("riya@example.com");
    await waitFor(() => expect(screen.getByText("Too many tries. Wait a little, or write to Kavya.")).toBeTruthy());
    expect(screen.getByTestId("forgot-email").props.value).toBe("riya@example.com");
  });
  it("has the email from Log in already", async () => {
    typedEmail.set("riya@example.com ");
    await render(<Forgot />);
    expect(screen.getByTestId("forgot-email").props.value).toBe("riya@example.com");
    typedEmail.set("");
  });
});

it("ask for a call: a name and a number are enough, a missing number is not", async () => {
  const post = jest.spyOn(api, "post").mockResolvedValue({ received: true } as never);
  await render(
    <>
      <RequestPage />
      <AboveHost />
    </>,
  );
  await fireEvent.changeText(screen.getByTestId("request-name"), "Meera");
  await fireEvent.press(screen.getByTestId("request-send"));
  expect(screen.getByText("Write your WhatsApp number.")).toBeTruthy();
  expect(post).not.toHaveBeenCalled();
  await fireEvent.changeText(screen.getByTestId("request-phone"), "98765 43210");
  // Two taps close together count once.
  await act(async () => void (await new Promise((r) => setTimeout(r, 700))));
  await fireEvent.press(screen.getByTestId("request-send"));
  await waitFor(() => expect(post).toHaveBeenCalledWith("/public/request-invitation", { name: "Meera", phone: "98765 43210" }, { auth: false }));
  await act(async () => void (await new Promise((r) => setTimeout(r, 600))));
  expect(screen.getByText("Kavya will call you.")).toBeTruthy();
});

describe("small things", () => {
  it("Send waits for words", async () => {
    const post = jest.spyOn(api, "post").mockResolvedValue({ id: "d" } as never);
    await render(<MessagePage />);
    expect(screen.getByText("Write your message")).toBeTruthy();
    await fireEvent.changeText(screen.getByTestId("message-text"), "My partner changed.");
    expect(screen.getByText("Send")).toBeTruthy();
    expect(post).not.toHaveBeenCalled();
  });
  it("the rules have one heading inside a panel that has it", async () => {
    const rules = { accepted: false, title: "Before you post", rules: ["Be kind."], link: "/policies" };
    await render(<Rules rules={rules} bare />);
    expect(screen.queryByText("Before you post")).toBeNull();
    expect(screen.getByText("Be kind.")).toBeTruthy();
  });
  it("without a file one button chooses the PDF, the row only names the case", async () => {
    const choose = jest.fn();
    const t = { id: "v1", from: 3, sent: null } as never;
    await render(<PapersBox t={t} p={{ pack: null, fault: null, choose, max: 1 } as never} />);
    expect(screen.getByText("Case 4")).toBeTruthy();
    expect(screen.queryByText("Choose the PDF")).toBeNull();
    await fireEvent.press(screen.getByTestId("paper-0"));
    expect(choose).not.toHaveBeenCalled();
  });
  it("the list keeps the first words of a message", () => {
    expect(doubtListView({ items: [{ id: "a", title: "Message: Attendance", start: "I was there" }, { id: "b", title: "x" }] }).items.map((d) => d.start)).toEqual(["I was there", undefined]);
  });
});

describe("names and room", () => {
  const read = (f: string) => readFileSync(join(__dirname, "../src/next", f), "utf8");
  it("a place keeps its name: what changes stands in the line under it", () => {
    const names: [string, string][] = [["me/certificates", "Certificates"], ["day/notices", "Notices"], ["day/opd", "OPD day"], ["day/session", "Session"], ["day/papers", "Send papers"], ["day/reflection", "Reflection"], ["clinic/cases", "My cases"], ["clinic/team", "My team"], ["clinic/partner", "My travel partner"], ["clinic/requests", "My requests"], ["learn/tasks", "Tasks"], ["me/journey-page", "My journey"], ["me/requests", "Letters"], ["me/record", "My record"], ["me/sunday", "The Sunday note"], ["me/progress", "What I learned"], ["me/calls", "A call with Kavya"], ["me/verify", "Is it real?"], ["practise/board", "Leaderboard"], ["casebook/screens", "Casebook"], ["lab/screens", "Psychology Lab"]];
    for (const [file, name] of names) {
      const titles = [...read(`${file}.tsx`).matchAll(/<Screen\s+title=("[^"]*"|\{[^\n]*)/g)].map((m) => m[1]!);
      expect([file, titles.includes(`"${name}"`)]).toEqual([file, true]);
      // A title that asks for something ("x ? a : b") would change again.
      expect([file, titles.filter((t) => /^\{[^}]* \? /.test(t))]).toEqual([file, file === "casebook/screens" ? [expect.stringContaining('"One moment"')] : []]);
    }
  });
  it("a long batch name keeps to one line above the title", async () => {
    await render(<TitleBar title="Teaching" over="Cohort 2, evening" onOver={() => undefined} />);
    expect(screen.getByText("Cohort 2, evening").props.numberOfLines).toBe(1);
  });
});
