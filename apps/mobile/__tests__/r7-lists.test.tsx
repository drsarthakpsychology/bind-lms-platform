import { screen, waitFor } from "@testing-library/react-native";
import * as React from "react";
import { Text } from "react-native";

import { Screen, screenList } from "@/ds";
import { notificationLines } from "@/screens/notifications/list";
import { refLines } from "@/screens/reference/reference";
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
