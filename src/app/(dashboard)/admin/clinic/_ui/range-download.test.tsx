// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { RangeDownload } from "./range-download";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("RangeDownload", () => {
  it("a refusal shows a plain line and saves nothing", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ error: "Pick 186 days or fewer." }), { status: 400 })));
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);
    render(<RangeDownload href="/api/admin/clinic/attendance-csv?from=a&to=b" label="Download" />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Download" }));
    });
    expect(screen.getByRole("alert").textContent).toBe("Pick 186 days or fewer.");
    expect(click).not.toHaveBeenCalled();
  });

  it("a file is saved under its own name", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("Session\r\n", { status: 200, headers: { "Content-Disposition": 'attachment; filename="C attendance.csv"' } })));
    vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: vi.fn(() => "blob:x"), revokeObjectURL: vi.fn() }));
    let saved = "";
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
      saved = this.download;
    });
    render(<RangeDownload href="/x" label="Download" />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Download" }));
    });
    expect(saved).toBe("C attendance.csv");
    expect(screen.queryByRole("alert")).toBeNull();
  });
});
