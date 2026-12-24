import { test, expect } from "@playwright/test";
import { go } from "./helpers";

/**
 * Interaction smoke — exercise the flows, not just the render.
 * Session is pre-authenticated via global setup.
 * AI features run on fixtures when AI_ENABLED is unset (fixture fallback).
 */

test.describe("interactive flows", () => {
  test("consulting room opens a session", async ({ page }) => {
    await go(page, "/practice/consulting-room");
    await expect(page.locator("h1")).toContainText(/choose your patient|consulting/i);
    const start = page.getByRole("button", { name: /start session/i }).first();
    await start.click();
    await page.waitForURL(/\/practice\/consulting-room\/session\//, { timeout: 10000 });
    console.log("✓ consulting room session started");
  });

  test("case library search works", async ({ page }) => {
    await go(page, "/practice/library");
    await expect(page.locator("h1")).toContainText("Case library");
    const input = page.locator("input[placeholder*='Search']");
    await input.fill("depression");
    await input.press("Enter");
    await page.waitForTimeout(800);
    const shown = await page.getByText(/Showing \d+ of \d+|No matches/i).count();
    expect(shown).toBeGreaterThan(0);
    console.log("✓ library search works");
  });
});
