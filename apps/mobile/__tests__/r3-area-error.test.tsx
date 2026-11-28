import { fireEvent, screen } from "@testing-library/react-native";
import * as React from "react";

import { AreaErrorBoundary } from "@/nav/area-error";
import { render } from "./utils";

jest.spyOn(console, "error").mockImplementation(() => undefined);

describe("a screen problem stays on that screen (app-6)", () => {
  it("shows Try again and Back, and Try again only redraws the screen", async () => {
    const retry = jest.fn(async () => undefined);
    await render(<AreaErrorBoundary error={new Error("boom")} retry={retry} />);
    expect(screen.getByTestId("area-error")).toBeTruthy();
    fireEvent.press(screen.getByTestId("area-error-retry"));
    expect(retry).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("area-error-back")).toBeTruthy();
  });

  it("every lecture, study, practise, clinic and admin screen has it", () => {
    const fs = require("fs") as typeof import("fs");
    const path = require("path") as typeof import("path");
    const root = path.join(__dirname, "..", "app");
    const walk = (d: string): string[] => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
    const areas = ["(admin)", "lecture", "study", "practise", "game", "prep", "clinic"].map((a) => path.join(root, a));
    const files = areas.flatMap(walk).filter((f) => f.endsWith(".tsx") && !f.endsWith("_layout.tsx"));
    expect(files.length).toBeGreaterThan(40);
    const missing = files.filter((f) => !/export \{ AreaErrorBoundary as ErrorBoundary \}/.test(fs.readFileSync(f, "utf8")));
    expect(missing).toEqual([]);
  });
});
