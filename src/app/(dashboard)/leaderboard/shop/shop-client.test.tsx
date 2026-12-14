import { afterEach, describe, expect, it, vi } from "vitest";
import { renderToString } from "react-dom/server";

vi.mock("../actions", () => ({ buyItem: vi.fn(), wearLook: vi.fn() }));
import { SHOP_READY } from "@/lib/leagues/shop";
import { ShopClient } from "./shop-client";

const props = {
  ready: true,
  balance: 500,
  streak: { count: 3, alive: true },
  repair: { ok: true, text: "Fix a missed day." },
  owned: [],
  look: null,
  serverState: null,
  save: async () => undefined,
};
const before = { ...SHOP_READY };

afterEach(() => Object.assign(SHOP_READY, before));

describe("Shop items that are not ready", () => {
  it("never shows Coming soon, and leaves the item out", () => {
    Object.assign(SHOP_READY, { hints_3: false, bonus_case: false });
    const html = renderToString(<ShopClient {...props} />);
    expect(html).not.toMatch(/coming soon/i);
    expect(html).not.toContain("Buy 3 hints");
    expect(html).toContain("Help");
  });

  it("shows the item with a Buy button when it is ready", () => {
    Object.assign(SHOP_READY, { hints_3: true, bonus_case: true });
    const html = renderToString(<ShopClient {...props} />);
    expect(html).not.toMatch(/coming soon/i);
    expect(html.match(/aria-label="Buy [^"]*"/g)?.length).toBeGreaterThanOrEqual(3);
  });
});
