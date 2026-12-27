import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidateTag: vi.fn(), unstable_cache: (fn: unknown) => fn }));
vi.mock("@/lib/site-facts/server", async (original) => {
  const m = await original<typeof import("@/lib/site-facts/server")>();
  const { FIRST } = await import("@/lib/site-facts/facts");
  return { ...m, siteFacts: async (now = Date.now()) => m.publicView({ states: FIRST, counted: null, days: { seats: null, trained: null } }, now) };
});

import { SiteMenu } from "./site-menu";
import { TOPICS } from "./topics";

describe("the menu on the pages of the app", () => {
  it("is the same menu, with every topic and the search, once the website is on", async () => {
    const h = renderToStaticMarkup(await SiteMenu({ path: "/policies", live: true }));
    for (const t of TOPICS) expect(h).toContain(`<strong>${t.label.replace("'", "&#x27;")}</strong>`);
    for (const x of ["data-menu", 'id="menu"', "data-find", 'src="/front/nav.js"', "--blue:", ".v-x{", ".btn-lime{"]) expect(h).toContain(x);
  });
  it("is not there before", async () => {
    expect(await SiteMenu({ live: false })).toBeNull();
  });
});
