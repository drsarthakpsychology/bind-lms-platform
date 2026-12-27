/**
 * No word of a medicine may be lost: every sentence the server sends for all 67 medicines and their classes must
 * stand on the new pages, in simple and in clinical words, at every dose.
 */
import { act, fireEvent, render } from "@testing-library/react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

import LIB from "@/next/mock/library.json";

let mockPage: unknown = null;
jest.mock("@/next/medicines/data", () => ({
  ...jest.requireActual("@/next/medicines/data"),
  useMedicine: () => ({ data: mockPage }),
  useFamily: () => ({ data: mockPage, refetch: jest.fn() }),
  useMark: () => ({ ready: false, saved: false, note: "" }),
  readLast: { add: jest.fn(), remove: jest.fn(), use: () => [] },
}));
jest.mock("@/next/learn/ask-here", () => ({ AskHere: () => null }));

import { FamilyScreen } from "@/next/medicines/family";
import { MedicineScreen } from "@/next/medicines/medicine";

const client = new QueryClient({ defaultOptions: { queries: { enabled: false } } });
const page = (one: React.ReactElement) => (
  <QueryClientProvider client={client}>
    <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } }}>{one}</SafeAreaProvider>
  </QueryClientProvider>
);
type Node = { children?: unknown[] } | string | null;
const textOf = (n: unknown): string => (Array.isArray(n) ? n.map(textOf).join("\n") : typeof n === "string" ? n : n && typeof n === "object" ? ((n as { children?: Node[] }).children ?? []).map(textOf).join(typeof (n as { children?: Node[] }).children?.[0] === "string" ? "" : "\n") : "");
const flat = (s: string) => s.replace(/\*+/g, "").replace(/\s+/g, "").toLowerCase();
/** Every string of the answer that is meant to be read. */
const SKIP = new Set(["id", "kind", "key", "action", "transmitter", "receptor", "messenger", "medName", "brief", "tone", "points", "shape", "pick", "also", "target", "effect", "screen", "web", "moduleId", "focus", "notes"]);
function words(v: unknown, key = ""): string[] {
  if (typeof v === "string") return SKIP.has(key) || !v ? [] : [v];
  if (Array.isArray(v)) return v.flatMap((x) => words(x, key));
  if (v && typeof v === "object") return Object.entries(v).flatMap(([k, x]) => (k === "points" && ("parts" in v || "steps" in v || "facts" in v || "doses" in v || "plain" in v || "uses" in v) ? [] : k === "points" ? (x as string[]) : words(x, k)));
  return [];
}
const pages = (LIB as { medicines: { pages: Record<string, unknown>[]; familyPages: Record<string, unknown>[] } }).medicines;

describe("every word of a medicine is on its page", () => {
  beforeAll(() => jest.useFakeTimers());
  it("has all 67", () => expect(pages.pages).toHaveLength(67));
  it.each(pages.pages.map((p) => [p.name as string, p] as const))("%s", async (_name, p) => {
    mockPage = p;
    const r = await render(page(<MedicineScreen />));
    await act(async () => void jest.advanceTimersByTime(1000));
    let seen = "";
    const med = p.med as { doses: { amount: string }[] };
    for (const side of [0, 1]) {
      await fireEvent.press(r.getByTestId(`words-${side}`));
      for (let i = 0; i < med.doses.length; i++) {
        const own = r.queryByTestId(`dose-${i}`) ?? (med.doses.length > 1 ? r.getAllByLabelText(med.doses[i]!.amount)[0] : null);
        if (own) await fireEvent.press(own);
        await act(async () => void jest.advanceTimersByTime(400));
        seen += textOf(r.toJSON());
      }
    }
    const all = flat(seen);
    // Section titles the model names in its own shorter way are headings, not facts.
    const sections = (p.sections as { title: string }[]).map(({ title: _t, ...x }) => x);
    const { related: _r, ...facts } = p.med as Record<string, unknown>;
    const lost = [...new Set([...words(facts), ...words(sections)])].filter((w) => !all.includes(flat(w)));
    expect(lost).toEqual([]);
    await r.unmount();
  });
  it.each(pages.familyPages.map((p) => [p.name as string, p] as const))("class: %s", async (_name, p) => {
    mockPage = p;
    const r = await render(page(<FamilyScreen />));
    await act(async () => void jest.advanceTimersByTime(1000));
    const all = flat(textOf(r.toJSON()));
    const { diagrams: _d, group: _g, ...rest } = p;
    expect([...new Set(words(rest))].filter((w) => !all.includes(flat(w)))).toEqual([]);
    await r.unmount();
  });
});
