/** Many questions of one student stand together under the name. */
import { fireEvent, render, screen } from "@testing-library/react-native";
import * as React from "react";

jest.mock("expo-router", () => ({ router: { push: jest.fn(), back: jest.fn(), replace: jest.fn(), canGoBack: () => true }, usePathname: () => "/admin/messages", useSegments: () => [], useIsFocused: () => true, useFocusEffect: () => undefined, useLocalSearchParams: () => ({}) }));

import { T } from "@/next/kit";
import { StudentRow } from "@/next/messages/talk-row";
import { byStudent, forOneAnswer, inOrder, type Talk } from "@/next/messages/talks";

const talk = (key: string, whoId: string | null, at: string, o: Partial<Talk> = {}): Talk => ({ key: `doubt.${key}`, ref: key, kind: "doubt", who: whoId === "r" ? "Riya Shah" : "Kabir Rao", whoId, batch: null, title: `Question ${key}`, line: "", at, state: "waiting", wrong: false, again: false, place: null, same: [], ...o });
const list = inOrder([
  talk("1", "r", "2026-12-20T05:00:00Z"),
  talk("2", "k", "2026-12-21T05:00:00Z"),
  talk("3", "r", "2026-12-22T05:00:00Z"),
  talk("4", "r", "2026-12-21T05:00:00Z", { key: "concern.4", kind: "concern", title: "Private concern" }),
  talk("5", "r", "2026-12-23T05:00:00Z", { key: "call.5", kind: "call" }),
]);

it("one line for each student, newest first with a private concern on top; calls stay alone", () => {
  expect(byStudent(list).map((l) => l.list.map((t) => t.ref))).toEqual([["4", "3", "1"], ["5"], ["2"]]);
  expect(forOneAnswer(byStudent(list)[0]!.list).map((t) => t.ref)).toEqual(["3", "1"]);
});

it("shows the count, opens to each question, and never the words of a concern", async () => {
  const group = byStudent(list)[0]!.list;
  const press = jest.fn();
  const view = (open: boolean) => <StudentRow list={group} open={open} onPress={press} row={(t) => <T>{t.title}</T>} />;
  await render(view(false));
  expect(screen.getByText("Riya Shah")).toBeTruthy();
  expect(screen.getByText(/^3 questions/)).toBeTruthy();
  expect(screen.getByText("One is a private concern")).toBeTruthy();
  expect(screen.queryByText("Question 1")).toBeNull();
  await fireEvent.press(screen.getByTestId("student-r"));
  expect(press).toHaveBeenCalled();
  await screen.rerender(view(true));
  expect(screen.getByText("Question 1")).toBeTruthy();
  expect(screen.getByText("One answer to 2 doubts")).toBeTruthy();
});
