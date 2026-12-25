import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/** The app keeps its own copy of the pure form files. They must say the same; only the import addresses differ. */
const PAIRS: [string, string][] = [
  ["src/components/clinic/leave-form.ts", "apps/mobile/src/clinic/leave-form.ts"],
  ["src/components/course-end/request-form.ts", "apps/mobile/src/course-end/request-form.ts"],
  ["src/lib/profile-details/fields.ts", "apps/mobile/src/details/fields.ts"],
  ["src/lib/profile-details/form.ts", "apps/mobile/src/details/form.ts"],
];
const body = (f: string) => readFileSync(f, "utf8").replace(/from "@\/[^"]+"/g, 'from "@"');

describe("the app's copies of the form files", () => {
  it.each(PAIRS)("%s", (web, app) => expect(body(app)).toBe(body(web)));
});
