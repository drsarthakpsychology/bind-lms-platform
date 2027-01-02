import { expect, it, vi } from "vitest";

vi.mock("@/lib/app-api/route", () => ({ appRoute: (_: unknown, run: (c: { req: Request }) => unknown) => (req: Request) => run({ req }) }));
vi.mock("@/lib/people/need-help-data", () => ({ loadNeedHelp: async () => ({ students: [{ id: "u1", messaged: "Messaged yesterday" }] }) }));
import { GET } from "./route";

const ask = async (build: string) => JSON.stringify(await (GET as unknown as (r: Request) => Promise<unknown>)(new Request("http://x", { headers: { "x-app-build": build } })));
it("build 442 gets the list without the words, every other app with them", async () => {
  expect(await ask("442")).not.toContain("Messaged");
  expect(await ask("443")).toContain("Messaged");
  expect(await ask("420")).toContain("Messaged");
});
