/**
 * What the new pages show of the medicines must keep its meaning, for all 67: the server's own lines in their order,
 * the tablets that exist, dose steps that can be compared, a receptor drawing that is true, and help at once for
 * whoever marks thoughts of self harm.
 */
import { act, fireEvent, render } from "@testing-library/react-native";
import * as React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

import LIB from "@/next/mock/library.json";
import type { MedicinePage } from "@/practise/contract";

jest.mock("expo-router", () => ({ useLocalSearchParams: () => ({ id: "phq-9" }), useFocusEffect: () => undefined, useIsFocused: () => true, useNavigation: () => ({ setOptions: () => undefined }), usePathname: () => "/selfcheck/phq-9", router: { push: jest.fn(), back: jest.fn(), canGoBack: () => false } }));

import { FILL } from "@/next/medicines/drawings/curves";
import { Synapse } from "@/next/medicines/drawings/synapse";
import { doseParts, medicineParts, tabletSizes } from "@/next/medicines/plan";
import { CheckPage } from "@/next/me/check";

const pages = (LIB as unknown as { medicines: { pages: MedicinePage[] } }).medicines.pages;
type Src = { uses: string[]; common: string[]; serious: string[]; checks: string[]; interactions: string[]; forms: string; doses: { amount: string }[]; defaultDose: number };

describe("a medicine keeps its meaning", () => {
  it.each(pages.map((p) => [p.name, p] as const))("%s", (_n, p) => {
    const x = medicineParts(p);
    const m = p.med as unknown as Src;
    expect([x.uses, x.common, x.serious, x.checks, x.mix, x.forms, x.doses, x.defaultDose]).toEqual([m.uses, m.common, m.serious, m.checks, m.interactions, m.forms, m.doses, m.defaultDose]);
    const warnings = p.sections.find((s) => s.id === "warnings") as { parts: unknown };
    expect(x.danger).toEqual(warnings.parts);
    // Each drawn tablet is a strength the words name, never one in micrograms or mg/mL.
    for (const t of x.tablets) expect(m.forms.replace(/\([^)]*\)/g, "").replace(/\d+(\.\d+)?\s*mg\/mL/g, "")).toMatch(new RegExp(`(^|[^\\d.])${t.label.replace(".", "\\.")}([^\\d.]|$)`));
    // Bars only where every step is counted in the same way.
    if (x.doseParts) for (const word of [/mmol/, /mg\/kg/, /\ba day\b/, /\bER\b/, /times|twice/, /\bthen\b/]) expect(new Set(m.doses.map((d) => word.test(d.amount))).size).toBe(1);
  });
  it("does not draw one dose beside the total of a day", () => {
    expect(doseParts([{ amount: "0.25 to 0.5 mg", label: "Usual dose", use: "" }, { amount: "3 mg a day", label: "Maximum", use: "" }])).toBeNull();
    expect(tabletSizes("Depot injection (decanoate) 25 mg/mL")).toEqual([]);
  });
  it("speaks of a green piece only where one is drawn", async () => {
    const a = await render(<Synapse medName="Acamprosate" action="glutamate" transmitter="glutamate" title="A" />);
    expect(a.queryByText(/green piece/)).toBeNull();
    await a.unmount();
    const b = await render(<Synapse medName="Sertraline" action="reuptake" transmitter="serotonin" title="S" />);
    expect(b.getByText(/green piece/)).toBeTruthy();
    await b.unmount();
  });
  it("draws a blocker above an inverse agonist and below a partial agonist", () => {
    const [inverse, blocker, partial, full] = FILL;
    expect(inverse).toBeLessThan(blocker);
    expect(blocker).toBeLessThan(partial);
    expect(partial).toBeLessThan(full);
  });
});

describe("the low mood check", () => {
  const run = async (last: number) => {
    jest.useFakeTimers();
    const r = await render(
      <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } }}>
        <CheckPage />
      </SafeAreaProvider>,
    );
    await fireEvent.press(r.getByTestId("check-go"));
    for (let i = 0; i < 9; i++) {
      await fireEvent.press(r.getByTestId(`check-option-${i === 8 ? last : 0}`));
      await act(async () => void jest.advanceTimersByTime(400));
    }
    return r;
  };
  it("shows 14416 at once when thoughts of self harm are marked, and again on the result", async () => {
    const r = await run(1);
    expect(r.getByTestId("talk")).toBeTruthy();
    expect(JSON.stringify(r.toJSON())).toContain("14416");
    await fireEvent.press(r.getByTestId("check-option-0"));
    await act(async () => void jest.advanceTimersByTime(400));
    expect(r.getByTestId("check-urgent")).toBeTruthy();
    expect(r.getByTestId("check-call")).toBeTruthy();
    await r.unmount();
  });
  it("does not when they are not", async () => {
    const r = await run(0);
    expect(r.queryByTestId("talk")).toBeNull();
    await r.unmount();
  });
});
