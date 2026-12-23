import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import type { SaveItem } from "@/api/contract";
import { mock } from "@/api/mock/server";
import { api, session } from "@/auth";
import { createOutbox } from "@/lib/outbox";
import { memoryStore } from "@/lib/storage";
import { WrittenScreen } from "@/practise/prep/answers";
import { ShortScreen } from "@/practise/prep/long";
import { setWrittenStoreForTest } from "@/practise/prep/written-store";
import { render } from "./utils";

const params = useLocalSearchParams as jest.Mock;
let id = "";
let point = "";

beforeAll(async () => {
  await session.boot();
  await session.signIn("ananya@example.com", "pw");
  await session.choosePin("2580");
});
beforeEach(async () => {
  mock.reset();
  setWrittenStoreForTest(memoryStore());
  id = (await api.get<{ id: string }>("/prep/written/open?kind=long")).id;
  point = (await api.get<{ item: { points: string[] } }>(`/prep/written/question/long/${id}`)).item.points[0]!;
});

const press = async (t: string) => {
  await waitFor(() => expect(screen.getByTestId(t)).toBeTruthy(), { timeout: 4000 });
  await fireEvent.press(screen.getByTestId(t));
};

it("a long answer goes plan, write, check, improve, and the first try is kept", async () => {
  params.mockReturnValue({ kind: "long", id });
  await render(<WrittenScreen />);
  await waitFor(() => expect(screen.getByText("First, plan it")).toBeTruthy(), { timeout: 4000 });
  await press("to-write");
  await fireEvent.changeText(screen.getByTestId("answer-box"), `About ${point}`);
  await press("to-check");
  expect(screen.getByText("Now check it")).toBeTruthy();
  expect(screen.getByText("Key words found")).toBeTruthy();
  expect(screen.getAllByText(/^We saw: /).length).toBeGreaterThan(0);
  await press("save-marks");
  expect(screen.getByText("Our full answer")).toBeTruthy();
  await press("improve");
  expect(screen.getByText("Missing last time")).toBeTruthy();
  expect(screen.getByTestId("answer-box").props.value).toBe(`About ${point}`);
});

it("typed words are there again after the screen was closed", async () => {
  params.mockReturnValue({ kind: "long", id });
  const first = await render(<WrittenScreen />);
  await press("to-write");
  await fireEvent.changeText(screen.getByTestId("answer-box"), "Half an answer");
  await first.unmount();
  await render(<WrittenScreen />);
  await waitFor(() => expect(screen.getByTestId("answer-box").props.value).toBe("Half an answer"), { timeout: 4000 });
});

it("short answers open one question from the start page", async () => {
  params.mockReturnValue({});
  await render(<ShortScreen />);
  await waitFor(() => expect(screen.getByTestId("open-one")).toBeTruthy(), { timeout: 4000 });
  expect(screen.getByText(/40% then 80%/)).toBeTruthy();
});

it("the outbox keeps only the newest copy of each try", async () => {
  const box = createOutbox({ store: memoryStore(), post: async () => { throw new Error("offline"); }, schedule: () => undefined });
  const add = (n: number, v: string) => box.add({ kind: "written", payload: { try: { kind: "long", item: "q", n, body: { v } } } });
  await add(1, "a");
  await add(1, "ab");
  await add(2, "c");
  expect(box.items().map((i) => (i as Extract<SaveItem, { kind: "written" }>).payload.try.body)).toEqual([{ v: "ab" }, { v: "c" }]);
});
