// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ImageViewer } from "./image-viewer";

/* A 390 by 600 box and a 1950 by 1000 picture: the whole picture is 390 by 200. */
beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(390);
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(600);
  vi.spyOn(HTMLImageElement.prototype, "naturalWidth", "get").mockReturnValue(1950);
  vi.spyOn(HTMLImageElement.prototype, "naturalHeight", "get").mockReturnValue(1000);
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const draw = () => {
  render(<ImageViewer signedUrl="/api/media/materials/m1" title="Brain" watermarkLabel="asha@example.com" />);
  fireEvent.load(pic());
};
const pic = () => screen.getByRole("img", { name: "Brain" });
const box = () => screen.getByTestId("picture-box");
const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
const fingers = (gap: number) => ({ touches: [{ clientX: 100, clientY: 100 }, { clientX: 100 + gap, clientY: 100 }] });

it("zoomed, the picture is really larger inside a box that scrolls, and Fit brings the whole picture back", () => {
  draw();
  expect(pic()).toHaveStyle({ width: "390px", height: "200px" });
  for (let i = 0; i < 8; i++) press("Zoom in");
  expect(screen.getByText("400%")).toBeInTheDocument();
  expect(pic()).toHaveStyle({ width: "1560px", height: "800px" });
  expect(pic().style.transform).toBe("");
  expect(box().className).toContain("overflow-auto");
  expect(box()).toHaveAttribute("tabindex", "0");
  press("Fit");
  expect(pic()).toHaveStyle({ width: "390px", height: "200px" });
});

it("a pinch starts from the zoom already there", () => {
  draw();
  fireEvent.touchStart(box(), fingers(100));
  fireEvent.touchMove(box(), fingers(110));
  expect(screen.getByText("110%")).toBeInTheDocument();
  fireEvent.touchEnd(box(), { touches: [] });
  press("Fit");
  press("Zoom in");
  press("Zoom in");
  fireEvent.touchStart(box(), fingers(100));
  fireEvent.touchMove(box(), fingers(100));
  expect(screen.getByText("200%")).toBeInTheDocument();
  fireEvent.touchMove(box(), fingers(150));
  expect(screen.getByText("300%")).toBeInTheDocument();
  fireEvent.touchMove(box(), fingers(10));
  expect(screen.getByText("100%")).toBeInTheDocument();
});

it("the name stays outside the scrolling box, and the picture cannot be dragged off or saved from a menu", () => {
  draw();
  press("Zoom in");
  expect(box().contains(screen.getByText("asha@example.com"))).toBe(false);
  expect(pic()).toHaveAttribute("draggable", "false");
  expect(fireEvent.contextMenu(pic())).toBe(false);
});

it("every button is at least 44px", () => {
  draw();
  for (const b of screen.getAllByRole("button")) expect(b.className).toMatch(/\bh-11 min-w-11\b/);
});
