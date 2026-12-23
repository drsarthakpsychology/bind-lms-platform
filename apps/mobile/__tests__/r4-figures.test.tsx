import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render as rtlRender, screen } from "@testing-library/react-native";
import * as React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { keys } from "@/api/queries";
import { MedicineDiagram } from "@/library/med-diagrams";
import type { MedDiagram } from "@/practise/contract";
import { FigureWidget } from "@/study/widgets/diagrams";
import { ThemeProvider } from "@/theme";

/**
 * Study figures now reach the app with their colours as plain attributes
 * (no class names) and with a <title> and <desc>; medicine pages can carry a
 * "figure" picture. Older shapes must still draw, and unknown kinds draw nothing.
 */
const FIG = {
  v: 1,
  id: "snri-synapse",
  title: "How an SNRI works at the synapse",
  summary: "An SNRI blocks two recycling pumps.",
  viewBox: "0 0 252 300",
  labels: [{ id: "sert", name: "Serotonin pump", x: 160, y: 132, about: "The round pump carries serotonin back." }],
  svg: {
    light: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 252 300"><title>How an SNRI works</title><desc>Two pumps.</desc><rect x="10" y="10" width="40" height="20" fill="#1d44d8" fill-opacity="0.2" stroke="#111111"/><text x="20" y="40" fill="#4d4d4d">gap</text></svg>',
    dark: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 252 300"><title>How an SNRI works</title><desc>Two pumps.</desc><rect x="10" y="10" width="40" height="20" fill="#1d44d8" fill-opacity="0.2" stroke="#ffffff"/></svg>',
  },
};

async function withData(ui: React.ReactElement) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity, staleTime: Infinity } } });
  client.setQueryData(keys.figure(FIG.id), FIG);
  return await rtlRender(
    <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } }}>
      <QueryClientProvider client={client}>
        <ThemeProvider force="light">{ui}</ThemeProvider>
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

describe("study figures in the app", () => {
  it("draws a figure that carries a title, a description and plain colour attributes", async () => {
    await withData(<FigureWidget d={{ id: FIG.id }} />);
    expect(screen.getByTestId("w-figure")).toBeTruthy();
    expect(screen.getByText("Serotonin pump", { exact: false })).toBeTruthy();
  });

  it("a medicine page can show a study figure", async () => {
    const d: MedDiagram = { kind: "figure", id: FIG.id, title: null };
    await withData(<MedicineDiagram d={d} k="figure-0" />);
    expect(screen.getByTestId("w-figure")).toBeTruthy();
  });

  it("a picture kind the app does not know draws nothing", async () => {
    const d = { kind: "something-new", id: "x" } as unknown as MedDiagram;
    await withData(<MedicineDiagram d={d} k="x" />);
    expect(screen.queryByTestId("w-figure")).toBeNull();
    expect(screen.queryByTestId("med-diagrams")).toBeNull();
  });

  it("numbers labels the way the website does when the server sends n, and keeps the old order when it does not", async () => {
    const two = { ...FIG, id: "two", labels: [
      { id: "b", name: "Bravo part", x: 1, y: 1, about: "second on the website", n: 2 },
      { id: "a", name: "Alpha part", x: 2, y: 2, about: "first on the website", n: 1 },
    ] };
    const old = { ...FIG, id: "old", labels: [
      { id: "b", name: "Bravo part", x: 1, y: 1, about: "x" },
      { id: "a", name: "Alpha part", x: 2, y: 2, about: "y" },
    ] };
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity, staleTime: Infinity } } });
    client.setQueryData(keys.figure("two"), two);
    client.setQueryData(keys.figure("old"), old);
    const wrap = (ui: React.ReactElement) => (
      <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } }}>
        <QueryClientProvider client={client}>
          <ThemeProvider force="light">{ui}</ThemeProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    );
    const a = await rtlRender(wrap(<FigureWidget d={{ id: "two" }} />));
    expect(screen.getByLabelText("1. Alpha part")).toBeTruthy();
    expect(screen.getByLabelText("2. Bravo part")).toBeTruthy();
    a.unmount();
    await rtlRender(wrap(<FigureWidget d={{ id: "old" }} />));
    expect(screen.getByLabelText("1. Bravo part")).toBeTruthy();
    expect(screen.getByLabelText("2. Alpha part")).toBeTruthy();
  });
});
