import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render as rtlRender, screen } from "@testing-library/react-native";
import * as fs from "fs";
import * as path from "path";
import * as React from "react";
import { StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import type { WidgetBlock } from "@/api/contract";
import * as fx from "@/api/mock/fixtures";
import { assignmentFor } from "@/api/mock/fixtures";
import { session } from "@/auth";
import { ChoicePair, dirColors } from "@/clinic/ui";
import { RecordingHandIn } from "@/lecture/handin-ui";
import { MaterialBody } from "@/screens/lecture/material";
import { WidgetView } from "@/study/widgets";
import { ThemeProvider, dark, light, withColourBlind } from "@/theme";

/**
 * Round 7 design: the last colours written by hand in four app files now come
 * from the theme (src/theme/tokens.ts). These tests hold the new tokens to
 * WCAG AA on both looks, keep the files free of hand-written colours, and
 * draw each screen on the dark look.
 */

/** WCAG contrast of two #rrggbb colours. */
function contrast(a: string, b: string) {
  const lum = (h: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * bl!;
  };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x! + 0.05) / (y! + 0.05);
}

const metrics = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 24, left: 0, right: 0, bottom: 16 } };
async function renderOn(look: "light" | "dark", ui: React.ReactElement) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { retry: false } } });
  return rtlRender(
    <SafeAreaProvider initialMetrics={metrics}>
      <QueryClientProvider client={client}>
        <ThemeProvider force={look}>{ui}</ThemeProvider>
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

beforeAll(async () => {
  await session.boot();
  await session.signIn("ananya@example.com", "pw");
  await session.choosePin("2580");
});

describe("the new theme tokens", () => {
  it("pass WCAG AA on both looks, with colour-blind friendly colours on and off", () => {
    for (const base of [light, dark]) {
      for (const p of [base, withColourBlind(base)]) {
        // The stop square on the red record button (an icon: 3:1 is the floor, 4.5:1 is what we hold).
        expect(contrast(p.onDanger, p.danger)).toBeGreaterThanOrEqual(4.5);
        // The quiet page count on a printed page.
        expect(contrast(p.onPaperMuted, p.paper)).toBeGreaterThanOrEqual(4.5);
        // The big OUT word on its flood.
        expect(contrast(p.onField, p.fieldFlood)).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("the OUT flood comes from the theme and is the field colour on the light look", () => {
    expect(dirColors(light, "out")).toEqual({ bg: light.fieldFlood, fg: light.onField });
    expect(light.fieldFlood).toBe(light.field);
    expect(dirColors(dark, "out")).toEqual({ bg: dark.fieldFlood, fg: dark.onField });
    expect(dirColors(dark, "in")).toEqual({ bg: dark.lime, fg: dark.onLime });
  });

  it("the four files hold no colour written by hand", () => {
    const root = path.join(__dirname, "..", "src");
    for (const f of ["clinic/ui.tsx", "screens/lecture/material.tsx", "lecture/handin-ui.tsx", "study/widgets/scenes.tsx"]) {
      const code = fs.readFileSync(path.join(root, f), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
      expect({ f, found: code.match(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/g) }).toEqual({ f, found: null });
    }
  });
});

describe("the four screens on both looks", () => {
  it.each(["light", "dark"] as const)("a PDF's sample pages use the paper colours (%s)", async (look) => {
    const p = look === "dark" ? dark : light;
    await renderOn(look, <MaterialBody m={fx.lectureDetail("l5")!.materials[0]!} />);
    expect(screen.getByTestId("material-pages")).toBeTruthy();
    const count = screen.getByText(/Page 1 of 2/);
    expect(StyleSheet.flatten(count.props.style).color).toBe(p.onPaperMuted);
  });

  it.each(["light", "dark"] as const)("the recording form draws (%s)", async (look) => {
    await renderOn(look, <RecordingHandIn a={assignmentFor("l6")!} onDone={() => undefined} />);
    expect(screen.getByTestId("record-toggle")).toBeTruthy();
    expect(screen.getByText(/Tap to start/)).toBeTruthy();
  });

  it.each(["light", "dark"] as const)("the IN and OUT choices take the theme's colours (%s)", async (look) => {
    const p = look === "dark" ? dark : light;
    await renderOn(look, <ChoicePair value={null} onChange={() => undefined} options={{ in: { allowed: true, reason: null }, out: { allowed: true, reason: null } }} />);
    expect(screen.getByTestId("scan-choose-in")).toBeTruthy();
    expect(screen.getByTestId("scan-choose-out")).toBeTruthy();
    const words = screen.getAllByText(/^(IN|OUT)$/);
    expect(words.map((w) => StyleSheet.flatten(w.props.style).color)).toEqual([p.onLime, p.onField]);
  });

  it.each(["light", "dark"] as const)("the neuron scene draws (%s)", async (look) => {
    await renderOn(look, <WidgetView block={{ t: "widget", kind: "neuron", v: 1, data: {} } as WidgetBlock} ctx={{ moduleId: "m02", sectionId: "s1" }} />);
    expect(screen.getByTestId("neuron-fire")).toBeTruthy();
  });
});
