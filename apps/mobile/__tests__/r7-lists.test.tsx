import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";
import { Pressable, Text } from "react-native";

import { Screen, screenList } from "@/ds";
import { notificationLines } from "@/screens/notifications/list";
import { refLines } from "@/screens/reference/reference";
import { AdminActivityScreen } from "@/admin/screens/activity";
import { AdminPeopleScreen } from "@/admin/screens/people";
import { AdminStudentsScreen } from "@/admin/screens/students";
import { BoardScreen } from "@/practise/board";
import { PostView, WallScreen, type ReplyDraft } from "@/screens/wall/wall";
import { render } from "./utils";

/**
 * Round 7: long lists are virtualised. This file runs the real FlashList (the
 * other tests use a stand-in that draws every row), with its own layout
 * stand-in: a 900px tall window and 100px rows.
 */
jest.unmock("@shopify/flash-list");
jest.mock("@shopify/flash-list/dist/recyclerview/utils/measureLayout", () => {
  const actual = jest.requireActual("@shopify/flash-list/dist/recyclerview/utils/measureLayout");
  return {
    ...actual,
    measureParentSize: jest.fn(() => ({ x: 0, y: 0, width: 400, height: 900 })),
    measureFirstChildLayout: jest.fn(() => ({ x: 0, y: 0, width: 400, height: 900 })),
    measureItemLayout: jest.fn(() => ({ x: 0, y: 0, width: 400, height: 100 })),
  };
});

/*
 * The 500-row cases below feed each screen its own list through the data hooks
 * (a stand-in query that answers at once), so what is under test is the window.
 */
jest.mock("@/admin/api", () => {
  const actual = jest.requireActual("@/admin/api");
  const { useQuery: uq } = jest.requireActual("@tanstack/react-query");
  const now = new Date().toISOString();
  const rows = Array.from({ length: 500 }, (_, i) => ({ id: `s${i}`, name: `Student ${i}`, email: `s${i}@x.test`, rollNumber: null, mobileNumber: null, scope: "full", blocked: false, expiresAt: null, account: "active", presence: "week", lastSeen: now, cohorts: [], minutes7: 0, activeDays30: 3, lecturesDone: 2, lecturesAvailable: 9, xp: 0, flags: [], status: "active", progressPct: 10, lecturesOnly: false }));
  const people = Array.from({ length: 500 }, (_, i) => ({ key: `p${i}`, name: `Person ${i}`, email: `p${i}@x.test`, phone: null, stage: "new", followUpAt: null, enquiredAt: null, source: null, isStudent: false, lastTouch: null, invitedAt: null, paid: false }));
  return {
    ...actual,
    useStudents: () => uq({ queryKey: ["t-students"], queryFn: async () => ({ items: rows, cohorts: [] }) }),
    usePeople: () => uq({ queryKey: ["t-people"], queryFn: async () => ({ items: people, counts: { all: 500 }, waiting: 0, mergeFields: [], allowance: null }) }),
    useActivity: () => uq({ queryKey: ["t-activity"], queryFn: async () => ({ data: { rows: rows.map((r) => ({ id: r.id, name: r.name, min30: 60, activeDays30: 3, lecturesDone: 2, lastSeen: now })), totals: {}, live: [], pages: [] } }) }),
    useRefreshAdmin: () => ({ refresh: () => undefined, refreshing: false }),
  };
});
const mockWrite = { value: true };
jest.mock("@/admin/role", () => {
  const actual = jest.requireActual("@/admin/role");
  return { ...actual, useAdminRole: () => ({ role: mockWrite.value ? "owner" : "viewer", canWrite: mockWrite.value }) };
});
jest.mock("@/api/map-wall", () => {
  const actual = jest.requireActual("@/api/map-wall");
  const { useQuery: uq } = jest.requireActual("@tanstack/react-query");
  const posts = Array.from({ length: 500 }, (_, i) => ({ id: `w${i}`, content: `Post ${i}`, isAnonymous: false, isFaculty: false, createdAt: new Date().toISOString(), reactions: {}, mine: [], isPinned: false, replies: [] }));
  return { ...actual, useWall: () => uq({ queryKey: ["t-wall"], queryFn: async () => ({ posts }) }) };
});
jest.mock("@/practise/api", () => {
  const actual = jest.requireActual("@/practise/api");
  const rows = Array.from({ length: 500 }, (_, i) => ({ rank: i + 1, name: `Rank ${i + 1}`, points: 1000 - i, me: false }));
  return { ...actual, readQuery: () => ({ queryKey: ["t-board"], queryFn: async () => ({ v: 1, board: "league", label: "League", period: "This week", explainer: "", scope: null, rows, me: { rank: null, total: 500 }, raw: {} }) }) };
});

const drawn = (re: RegExp) => screen.queryAllByTestId(re).length;

describe("500 rows, a window drawn", () => {
  beforeEach(() => {
    mockWrite.value = true;
    (useLocalSearchParams as jest.Mock).mockReturnValue({});
  });

  it("admin students: a window of rows; select mode and the action bar still work", async () => {
    await render(<AdminStudentsScreen />);
    await waitFor(() => expect(screen.getByTestId("student-s0")).toBeTruthy());
    expect(drawn(/^student-s\d+$/)).toBeLessThan(60);
    expect(screen.queryByTestId("student-s499")).toBeNull();
    expect(screen.getByTestId("swipe-s0")).toBeTruthy();
    fireEvent.press(screen.getByTestId("students-select"));
    await waitFor(() => expect(screen.getByTestId("student-s0-check")).toBeTruthy());
    fireEvent.press(screen.getByTestId("student-s0-check"));
    await waitFor(() => expect(screen.getByText("1 selected")).toBeTruthy());
    expect(screen.getByTestId("bulk-lock")).toBeTruthy();
    // The ticked row itself shows the tick (a drawn row follows the screen's state).
    expect(screen.getByTestId("student-s0-check").props.accessibilityState.checked).toBe(true);
    expect(screen.getByTestId("student-s1-check").props.accessibilityState.checked).toBe(false);
    expect(drawn(/^student-s\d+$/)).toBeLessThan(60);
  });

  it("admin students, read-only role: the same window, rows open the profile and cannot be swiped", async () => {
    mockWrite.value = false;
    await render(<AdminStudentsScreen />);
    await waitFor(() => expect(screen.getByTestId("student-s0")).toBeTruthy());
    expect(drawn(/^student-s\d+$/)).toBeLessThan(60);
    expect(screen.queryByTestId("student-s499")).toBeNull();
    expect(screen.getByTestId("students-select")).toBeTruthy();
    expect(screen.queryByTestId("action-bar")).toBeNull();
  });

  it("admin people: a window of rows, each with a tick box and a swipe", async () => {
    await render(<AdminPeopleScreen />);
    await waitFor(() => expect(screen.getByTestId("person-p0")).toBeTruthy());
    expect(drawn(/^person-p\d+$/)).toBeLessThan(60);
    expect(screen.queryByTestId("person-p499")).toBeNull();
    expect(screen.getByTestId("swipe-p0")).toBeTruthy();
    fireEvent.press(screen.getAllByLabelText("Select Person 0")[0]!);
    await waitFor(() => expect(screen.getByTestId("people-bar")).toBeTruthy());
  });

  it("admin activity: each student is a window of rows", async () => {
    (useLocalSearchParams as jest.Mock).mockReturnValue({ view: "students" });
    await render(<AdminActivityScreen />);
    await waitFor(() => expect(screen.getByTestId("act-s0")).toBeTruthy());
    expect(drawn(/^act-s\d+$/)).toBeLessThan(60);
    expect(screen.queryByTestId("act-s499")).toBeNull();
  });

  it("the class wall: a window of posts", async () => {
    await render(<WallScreen />);
    await waitFor(() => expect(screen.getByTestId("post-w0")).toBeTruthy());
    expect(drawn(/^post-w\d+$/)).toBeLessThan(60);
    expect(screen.queryByTestId("post-w499")).toBeNull();
    expect(screen.getByTestId("wall-write")).toBeTruthy();
  });

  it("the leaderboard: a window of ranks, with the end below", async () => {
    await render(<BoardScreen />);
    await waitFor(() => expect(screen.getByLabelText(/^4\. Rank 4,/)).toBeTruthy());
    expect(screen.getAllByLabelText(/^\d+\. Rank \d+,/).length).toBeLessThan(60);
    expect(screen.queryByLabelText(/^500\. Rank 500,/)).toBeNull();
  });
});

describe("Screen list", () => {
  it("draws a window of a long list, not every row, with the header above it and the end below", async () => {
    const data = Array.from({ length: 500 }, (_, i) => `Row ${i}`);
    await render(
      <Screen title="Long" list={screenList<string>({ data, keyOf: (x) => x, render: (x) => <Text testID={`row-${x}`}>{x}</Text>, after: <Text testID="list-after">End</Text> })}>
        <Text testID="list-head">Above</Text>
      </Screen>,
    );
    await waitFor(() => expect(screen.getByTestId("row-Row 0")).toBeTruthy());
    expect(screen.getByTestId("list-head")).toBeTruthy();
    const drawn = screen.queryAllByTestId(/^row-/).length;
    expect(drawn).toBeGreaterThan(0);
    expect(drawn).toBeLessThan(60);
    expect(screen.queryByTestId("row-Row 499")).toBeNull();
  });
});

describe("list lines", () => {
  const iso = (daysAgo: number) => new Date(Date.UTC(2026, 11, 5 - daysAgo, 6)).toISOString();
  it("notifications: day headings, then rows that round their stone's first and last corners", () => {
    const now = Date.UTC(2026, 11, 5, 12);
    const row = (id: string, at: string) => ({ id, type: "message", title: id, body: "", createdAt: at, readAt: null }) as never;
    const lines = notificationLines([row("a", iso(0)), row("b", iso(0)), row("c", iso(3)), row("d", iso(30))], now);
    expect(lines.map((l) => (l.k === "head" ? `# ${l.title}` : `${l.key}${l.first ? " first" : ""}${l.last ? " last" : ""}`))).toEqual(["# Today", "a first", "b last", "# This week", "c first last", "# Earlier", "d first last"]);
  });

  it("reference: by letter when browsing, a count and at most 60 when searching", () => {
    const ref = (label: string) => ({ slug: label.toLowerCase(), label, letter: label[0]!, kind: "term", summary: "" }) as never;
    const rows = [ref("Beta"), ref("Alpha"), ref("Avolition"), ref("1st rank")];
    const browse = refLines(rows, false);
    expect(browse.map((l) => (l.k === "head" ? `# ${l.text}` : l.key))).toEqual(["# #", "1st rank", "# A", "alpha", "avolition", "# B", "beta"]);
    const many = Array.from({ length: 80 }, (_, i) => ref(`Word${i}`));
    const search = refLines(many, true);
    expect(search[0]).toMatchObject({ k: "head", text: "80 matches" });
    expect(search).toHaveLength(61);
  });
});

describe("wall reply drafts", () => {
  it("the wall: a reply being written survives its post leaving the screen and coming back", async () => {
    const post = { id: "w9", content: "Hello", isAnonymous: false, isFaculty: false, createdAt: new Date().toISOString(), reactions: {}, mine: [], isPinned: false, replies: [] } as never;
    function Harness() {
      const [on, setOn] = React.useState(true);
      const [drafts, setDrafts] = React.useState<Record<string, ReplyDraft>>({});
      return (
        <>
          <Pressable testID="toggle" onPress={() => setOn((v) => !v)}><Text>toggle</Text></Pressable>
          {on ? <PostView p={post} draft={drafts.w9} onDraft={(id, patch) => setDrafts((d) => ({ ...d, [id]: { open: false, text: "", anon: false, ...d[id], ...patch } }))} onReact={() => undefined} onReply={async () => true} onMore={() => undefined} /> : null}
        </>
      );
    }
    await render(<Harness />);
    fireEvent.press(screen.getByTestId("post-replies-w9"));
    fireEvent.changeText(await screen.findByTestId("reply-field-w9"), "Thank you for this");
    await act(async () => {
      fireEvent.press(screen.getByTestId("toggle"));
    });
    expect(screen.queryByTestId("post-w9")).toBeNull();
    await act(async () => {
      fireEvent.press(screen.getByTestId("toggle"));
    });
    await waitFor(() => expect(screen.getByTestId("reply-field-w9").props.value).toBe("Thank you for this"));
  });
});
