// @vitest-environment jsdom
import { render, waitFor } from "@testing-library/react";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

// The Next.js entry only adds the route name; without a router it would not start.
vi.mock("@vercel/speed-insights/next", () => import("@vercel/speed-insights/react"));

const sent = vi.fn<(...a: Parameters<typeof fetch>) => Promise<Response>>(async () => new Response(null, { status: 200 }));
const beacon = vi.fn(() => true);

import { SiteStats } from "./site-stats";

type Queue = [string, unknown][];
const hook = (queue: Queue | undefined) => queue?.find(([name]) => name === "beforeSend")?.[1] as (e: unknown) => { url: string } | null;

beforeAll(() => {
  window.fetch = sent as typeof fetch;
  Object.defineProperty(navigator, "sendBeacon", { value: beacon, configurable: true, writable: true });
  window.history.replaceState(null, "", "/setup?t=secret");
  render(<SiteStats />);
});
beforeEach(() => {
  sent.mockClear();
  beacon.mockClear();
});

describe("Vercel statistics", () => {
  it("both services get the address without its query", async () => {
    const w = window as unknown as { vaq?: Queue; siq?: Queue };
    await waitFor(() => expect(hook(w.siq)).toBeTypeOf("function"));
    for (const clean of [hook(w.vaq), hook(w.siq)]) {
      expect(clean({ type: "pageview", url: "https://s.test/setup?t=secret#x" })).toEqual({ type: "pageview", url: "https://s.test/setup" });
    }
  });

  it("their requests carry the site name only, and a bare 'came from'", async () => {
    await window.fetch("/_vercel/insights/view", { method: "POST", keepalive: true, body: JSON.stringify({ o: "https://s.test/setup?t=secret", r: "https://other.test/x?email=secret", ts: 1 }) });
    const init = sent.mock.calls[0]![1]!;
    expect(init).toMatchObject({ method: "POST", keepalive: true, referrerPolicy: "strict-origin" });
    expect(JSON.parse(init.body as string)).toEqual({ o: "https://s.test/setup", r: "https://other.test/x", ts: 1 });

    const body = new Blob(["{}"]);
    await window.fetch("/_vercel/speed-insights/vitals", { method: "POST", body });
    expect(sent.mock.calls[1]![1]).toMatchObject({ referrerPolicy: "strict-origin", body });
  });

  it("a body that cannot be read is not sent", async () => {
    await window.fetch("/_vercel/insights/event", { method: "POST", body: "t=secret" });
    expect(sent).not.toHaveBeenCalled();
  });

  it("the older way of sending gets the same setting", () => {
    expect(navigator.sendBeacon("/_vercel/speed-insights/vitals", "{}")).toBe(true);
    expect(beacon).not.toHaveBeenCalled();
    expect(sent.mock.calls[0]![1]).toMatchObject({ referrerPolicy: "strict-origin", keepalive: true });
  });

  it("every other request passes untouched", async () => {
    const init = { method: "POST", body: "x=1" };
    await window.fetch("/api/save?a=1", init);
    expect(sent.mock.calls[0]).toEqual(["/api/save?a=1", init]);
    expect(sent.mock.calls[0]![1]).toBe(init);
    navigator.sendBeacon("/api/visit", "x");
    expect(beacon).toHaveBeenCalledWith("/api/visit", "x");
  });
});
