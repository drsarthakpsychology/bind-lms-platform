import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import { router, useLocalSearchParams } from "expo-router";
import * as React from "react";

import * as L from "@/api/adapt-learn";
import { mock } from "@/api/mock/server";
import { session } from "@/auth";
import { pathFromLink } from "@/nav/targets";
import { MapScreen } from "@/screens/map/map";
import { MapPracticeScreen, seededOrder } from "@/screens/map/practice";
import { DoubtsScreen } from "@/screens/doubts/list";
import { render } from "./utils";

/** Press a button once it is enabled (state updates land a tick later in this test setup). */
async function pressWhenReady(id: string) {
  await waitFor(() => expect(screen.getByTestId(id).props.accessibilityState?.disabled).not.toBe(true));
  fireEvent.press(screen.getByTestId(id));
}

beforeAll(async () => {
  await session.boot();
  await session.signIn("ananya@example.com", "pw");
  await session.choosePin("2580");
});
beforeEach(() => {
  mock.reset();
  (useLocalSearchParams as jest.Mock).mockReturnValue({});
  (router.push as jest.Mock).mockClear?.();
});

describe("map and wall answers are read safely", () => {
  it.each([L.studyMapView, L.mapPracticeView].map((f) => [f.name, f] as const))("%s never throws", (_n, f) => {
    for (const j of [null, undefined, 3, "x", [], {}, { topics: [null, { id: "t" }], questions: [{ id: "q", kind: "mcq", text: "T", options: ["a"], answer: 4 }], posts: [{ id: "p", reactions: { heart: "x" }, mine: ["nope"] }] }]) expect(() => f(j as never)).not.toThrow();
  });

  it("drops questions it cannot show and keeps the states complete", () => {
    const r = L.mapPracticeView({ questions: [{ id: "a", kind: "mcq", text: "T", options: ["x", "y"], answer: 1 }, { id: "b", kind: "mcq", text: "T", options: ["x"], answer: 0 }, { id: "c", kind: "tf", text: "T", answer: "yes" }] });
    expect(r.questions.map((q) => q.id)).toEqual(["a"]);
    expect(L.studyMapView({}).states).toHaveLength(5);
  });

  it("orders options the same way every time for one question", () => {
    expect(seededOrder(4, "q1")).toEqual(seededOrder(4, "q1"));
    expect([...seededOrder(4, "q1")].sort()).toEqual([0, 1, 2, 3]);
  });

  it("opens website links to the map and the wall in the app", () => {
    expect(pathFromLink("https://vibhapsychology.com/study/map")).toBe("/map");
    expect(pathFromLink("https://vibhapsychology.com/study/map/practice?topic=m01")).toBe("/map/practice?topic=m01");
    expect(pathFromLink("https://vibhapsychology.com/wall")).toBe("/doubts");
  });
});

describe("Your map", () => {
  it("shows practice, weak spots, mix-ups and every topic, and opens a topic's skills", async () => {
    await render(<MapScreen />);
    expect(await screen.findByTestId("map-practise")).toBeTruthy();
    expect(screen.getByText("Anxiety disorders · Criteria")).toBeTruthy();
    expect(screen.getByText("Mania and Hypomania")).toBeTruthy();
    fireEvent.press(screen.getByTestId("map-topic-m01"));
    expect(await screen.findByText("Practise this topic")).toBeTruthy();
    expect(screen.getByText("88%")).toBeTruthy();
  });

  it("says what to do when there is nothing to fix", async () => {
    mock.setScenario("new");
    await render(<MapScreen />);
    expect(await screen.findByTestId("map-weak-empty")).toBeTruthy();
  });
});

describe("Map practice", () => {
  it("checks each answer at once, explains it, and ends with the score", async () => {
    await render(<MapPracticeScreen />);
    await screen.findByTestId("map-q-0");
    // Q1: pick the right answer (Hypomania, wherever it is in the order).
    fireEvent.press(screen.getByLabelText(/Hypomania/));
    await pressWhenReady("map-check");
    expect(await screen.findByTestId("verdict")).toBeTruthy();
    await pressWhenReady("verdict-next");
    // Q2 is true or false: a tap checks it.
    fireEvent.press(await screen.findByLabelText(/True/));
    await screen.findByTestId("verdict-next");
    await pressWhenReady("verdict-next");
    fireEvent.press(await screen.findByLabelText(/Liver enzymes/));
    await pressWhenReady("map-check");
    await screen.findByTestId("verdict-next");
    await pressWhenReady("verdict-next");
    expect(await screen.findByTestId("map-round-done")).toBeTruthy();
    expect(screen.getByLabelText("2 of 3 right")).toBeTruthy();
    await waitFor(() => expect(mock.log().filter((l) => l.path === "/study/map/practice/answers")).toHaveLength(3));
  });

  it("shows the real reason when the round cannot load", async () => {
    mock.setScenario("error");
    await render(<MapPracticeScreen />);
    expect(await screen.findByTestId("load-error")).toBeTruthy();
    expect(screen.queryByText(/Check your internet/)).toBeNull();
  });
});
