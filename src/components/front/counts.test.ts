import { expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidateTag: vi.fn(), unstable_cache: (fn: unknown) => fn }));

import { CASE_FILES } from "@/lib/learn/casefiles";
import { firstFacts, frontView } from "@/lib/front/facts";
import { pageHtml } from "@/lib/front/pages";
import { questionGroups } from "./questions";

it("the number of invented patients on the website is the number in the app", async () => {
  const now = Date.parse("2026-12-28T10:00:00+05:30");
  const said = `${CASE_FILES.length} invented patients`;
  expect(questionGroups(frontView(firstFacts(now), now)).flatMap((g) => g.items).find((x) => x.id === "practise")!.a).toContain(said);
  expect(await pageHtml("/online", firstFacts(now), now)).toContain(said);
});
