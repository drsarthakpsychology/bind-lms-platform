import { readdirSync } from "node:fs";
import { join } from "node:path";
import { getSortedRoutes } from "next/dist/shared/lib/router/utils";
import { expect, it } from "vitest";

/**
 * Two folders like people/[id] and people/[key] pass the type check and every
 * other test, but the site then does not start at all. Next's own check, here.
 */
it("no two dynamic folders fight over the same address", () => {
  const app = join(process.cwd(), "src/app");
  const routes = readdirSync(app, { recursive: true, encoding: "utf8" })
    .filter((f) => /(^|\/)(page|route)\.tsx?$/.test(f))
    .map((f) => "/" + f.split("/").slice(0, -1).filter((s) => !/^\(.*\)$/.test(s)).join("/"));
  expect(routes.length).toBeGreaterThan(100);
  expect(() => getSortedRoutes([...new Set(routes)])).not.toThrow();
});
