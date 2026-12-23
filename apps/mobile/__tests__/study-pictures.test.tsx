import { fireEvent, render as rtlRender, screen } from "@testing-library/react-native";
import * as React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

import type { WidgetBlock } from "@/api/contract";
import { WidgetView } from "@/study/widgets";
import { ThemeProvider } from "@/theme";

/** The flat study pictures: the student chooses, the picture answers, as on the website. */
const show = (kind: string, data: unknown) =>
  rtlRender(
    <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } }}>
      <ThemeProvider force="light">
        <WidgetView block={{ t: "widget", kind, v: 1, data } as unknown as WidgetBlock} ctx={{ moduleId: "m", sectionId: "1-1" }} />
      </ThemeProvider>
    </SafeAreaProvider>,
  );
const press = async (...ids: string[]) => {
  for (const id of ids) await fireEvent.press(screen.getByTestId(id));
};
const said = (re: RegExp) => expect(screen.getAllByText(re).length).toBeGreaterThan(0);

describe("study pictures", () => {
  it("relief: giving in is negative reinforcement", async () => {
    await show("conditioning", { kind: "relief", cue: "a door handle", event: "fear of germs", response: "washing hands" });
    await press("choice-do");
    said(/Negative reinforcement/);
  });
  it("pairing: guess first, then pair, then the cue alone", async () => {
    await show("conditioning", { kind: "classical" });
    await press("choice-guess-event", "choice-pair", "choice-pair", "choice-pair", "choice-cue");
    said(/conditioned stimulus/);
  });
  it("memory: the number is lost where attention failed", async () => {
    await show("memoryflow", {});
    await press("choice-miss");
    said(/Lost before it was stored/);
  });
  it("journey opens on a route that is offered", async () => {
    await show("journey", { drug: "esketamine", target: "NMDA", routes: ["nasal", "iv"] });
    expect(screen.queryByText(/tablet is swallowed/)).toBeNull();
    await press("reach-check");
    said(/About 50 mg/);
  });
  it.each([{ kind: "half-life" }, { kind: "half-life", halfLife: 21, every: 24, plan: "stop" }, { kind: "normal" }, { kind: "normal", second: 0.3 }, { kind: "normal", sample: true }, { kind: "sdt", common: 2 }, { kind: "sdt", low: true }, { kind: "forgetting" }, { kind: "inverted-u" }, { kind: "dose-response", show: "harm" }])("curve %j draws", async (d) => {
    await show("curve", d);
    expect(screen.getByTestId("w-curve")).toBeTruthy();
  });
  it("a same-picture line opens the picture in place, and draws nothing before", async () => {
    await show("link", { title: "Stress", note: "Look at the nerves.", pic: { kind: "stress", data: {} } });
    said(/Look at the nerves/);
    expect(screen.queryByTestId("w-stress")).toBeNull();
    await press("same-picture");
    expect(screen.getByTestId("w-stress")).toBeTruthy();
  });
});
