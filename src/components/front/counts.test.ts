import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { CASE_FILES } from "@/lib/learn/casefiles";
import { MEDS } from "@/lib/meds";
import { DISORDERS } from "@/lib/reference/disorders";
import { COUNTS } from "./learn-words";

describe("the numbers on the homepage", () => {
  it("are the numbers of the content itself: change COUNTS when this fails", () => {
    expect(COUNTS).toEqual({ disorders: DISORDERS.length, medicines: MEDS.length, cases: CASE_FILES.length });
  });
});
