// @vitest-environment jsdom
import * as React from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { MobileBottomSheet } from "@/components/mobile/mobile-bottom-sheet";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

import { useBackCloses } from "./use-back-closes";

const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 40))));
const back = async () => {
  window.history.back();
  await settle();
};
const at = () => window.location.pathname;

function Page({ inner = false, stuck = false }: { inner?: boolean; stuck?: boolean }) {
  const [open, setOpen] = React.useState(false);
  const [ask, setAsk] = React.useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>Open</button>
      <MobileBottomSheet open={open} onOpenChange={(o) => !stuck && setOpen(o)} title="Ask">
        <textarea aria-label="Words" />
        <button onClick={() => setOpen(false)}>Done</button>
        <button onClick={() => window.history.pushState({}, "", "/next")}>Go</button>
        {inner ? <button onClick={() => setAsk(true)}>Sure</button> : null}
      </MobileBottomSheet>
      <Dialog open={ask} onOpenChange={setAsk}>
        <DialogContent aria-describedby={undefined}>
          <DialogTitle>Really?</DialogTitle>
        </DialogContent>
      </Dialog>
    </>
  );
}

beforeEach(() => {
  window.history.pushState({}, "", "/before");
  window.history.pushState({}, "", "/page");
});
afterEach(async () => {
  cleanup();
  await settle();
});

describe("Back closes what is on top first", () => {
  it("closes the sheet and stays on the page, then leaves", async () => {
    const router = vi.fn();
    render(<Page />);
    window.addEventListener("popstate", router);
    fireEvent.click(screen.getByText("Open"));
    await back();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(at()).toBe("/page");
    // The router is not told: nothing about the page changed.
    expect(router).not.toHaveBeenCalled();
    await back();
    expect(at()).toBe("/before");
    window.removeEventListener("popstate", router);
  });
  it("closed with a button: one Back leaves, however often it was opened", async () => {
    render(<Page />);
    for (let i = 0; i < 3; i++) {
      fireEvent.click(screen.getByText("Open"));
      fireEvent.click(screen.getByText("Done"));
    }
    await back();
    expect(at()).toBe("/before");
  });
  it("a pop-up over a sheet closes first", async () => {
    render(<Page inner />);
    fireEvent.click(screen.getByText("Open"));
    fireEvent.click(screen.getByText("Sure"));
    await back();
    expect(screen.queryByText("Really?")).toBeNull();
    expect(screen.getByLabelText("Words")).toBeTruthy();
    await back();
    expect(screen.queryByLabelText("Words")).toBeNull();
    expect(at()).toBe("/page");
    await back();
    expect(at()).toBe("/before");
  });
  it("a sheet that cannot close now keeps the page", async () => {
    render(<Page stuck />);
    fireEvent.click(screen.getByText("Open"));
    await back();
    await back();
    expect(at()).toBe("/page");
    expect(screen.getByLabelText("Words")).toBeTruthy();
  });
  it("a link in the sheet is not undone, and Back from there works", async () => {
    render(<Page />);
    fireEvent.click(screen.getByText("Open"));
    fireEvent.click(screen.getByText("Go"));
    fireEvent.click(screen.getByText("Done"));
    await settle();
    expect(at()).toBe("/next");
    await back();
    expect(at()).toBe("/page");
    await back();
    expect(at()).toBe("/before");
  });
  it("a refresh that rewrites the history entry does not lose the place", async () => {
    render(<Page />);
    fireEvent.click(screen.getByText("Open"));
    act(() => window.history.replaceState({}, "", "/page?view=2"));
    fireEvent.click(screen.getByText("Done"));
    await back();
    expect(at()).toBe("/before");
  });
  it("works for our own full screen too", async () => {
    const close = vi.fn();
    function Full() {
      const [on, setOn] = React.useState(true);
      useBackCloses(on, () => {
        close();
        setOn(false);
      });
      return null;
    }
    render(<Full />);
    await back();
    expect(close).toHaveBeenCalledTimes(1);
    expect(at()).toBe("/page");
  });
});
