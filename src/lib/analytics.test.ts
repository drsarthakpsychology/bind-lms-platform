// @vitest-environment jsdom
/** The real PostHog code, with its network calls caught: what would leave the browser. */
import { beforeAll, expect, it, vi } from "vitest";

const out: string[] = [];

beforeAll(() => {
  vi.stubEnv("NEXT_PUBLIC_POSTHOG_KEY", "phc_test");
  window.history.replaceState(null, "", "/setup?t=secretcode&email=secretmail&utm_source=secretutm&gclid=secretclick#secrethash");
  Object.defineProperty(document, "referrer", { value: "https://www.google.com/search?q=secretwords", configurable: true });
  // jsdom's agent looks like a bot to PostHog, which then sends nothing.
  Object.defineProperty(navigator, "userAgent", { value: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36", configurable: true });
  const caught = vi.fn(async (url: unknown, init?: RequestInit) => {
    const body = init?.body;
    out.push(`${String(url)} ${body && typeof body !== "string" ? await new Response(body as BodyInit).text() : (body ?? "")}`);
    return new Response("{}", { status: 200 });
  });
  vi.stubGlobal("fetch", caught);
  window.fetch = caught as unknown as typeof fetch;
});

it("PostHog events carry no query, not in the page, the page before or the visit's first page", async () => {
  const { default: posthog } = await import("posthog-js");
  const init = vi.spyOn(posthog, "init");
  const { trackEvent, identifyUser } = await import("./analytics");
  const events: unknown[] = [];
  await trackEvent("warm-up");
  const client = init.mock.results[0]!.value as typeof posthog;
  client.on("eventCaptured", (e: unknown) => events.push(e));

  await trackEvent("$pageview", { path: "/setup" });
  await identifyUser("11111111-1111-4111-8111-111111111111", { from: "https://s.test/setup?t=secretcode" });

  expect(events.length).toBeGreaterThanOrEqual(2);
  const all = JSON.stringify(events);
  expect(all).toContain("/setup");
  expect(all).toContain("$session_entry_url");
  // The first page this browser opened, which PostHog adds by itself.
  expect(all).toMatch(/"\$set_once":\{[^}]*"\$current_url":"[^"?]*\/setup"/);
  expect(all).not.toContain("secret");

  // No side requests (feature switches, surveys) that skip the cleaning.
  await new Promise((r) => setTimeout(r, 300));
  expect(out.join("\n")).not.toContain("secret");
  expect(out.join("\n")).not.toMatch(/\/flags|\/decide|\/surveys/);
  expect(init.mock.calls[0]![1]).toMatchObject({ advanced_disable_flags: true, disable_session_recording: true, autocapture: false, capture_pageview: false });
});
