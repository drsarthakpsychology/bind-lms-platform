import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = path.resolve(import.meta.dirname, "..", "..");
const read = (p: string) => readFileSync(path.join(root, p), "utf8");

describe("bottom bars step aside for the phone keyboard", () => {
  it("the typing rule hides .kb-hide bars (unless the field is inside the bar)", () => {
    const css = read("src/app/globals.css");
    const rule = css.slice(css.indexOf("Typing on a phone"), css.indexOf("ThumbBar (components/mobile/thumb-bar.tsx)"));
    expect(rule).toContain(".kb-hide:not(:focus-within, [data-kb-keep])");
    expect(rule).toContain("display: none");
  });

  it.each([
    "src/app/(dashboard)/admin/credentials/studio/studio.tsx",
    "src/app/(dashboard)/practice/consulting-room/session/[sessionId]/graded-view.tsx",
    "src/components/study/reader.tsx",
    "src/components/study/reader-v2.tsx",
    "src/app/(dashboard)/admin/people/pipeline-v2.tsx",
    "src/app/(dashboard)/admin/forms/[id]/responses-v2.tsx",
    "src/app/(dashboard)/admin/emails/page.tsx",
    "src/app/(dashboard)/admin/_v2/mail.tsx",
    "src/components/reactions/reaction-layer.tsx",
  ])("%s marks its fixed bottom bar kb-hide", (file) => {
    expect(read(file)).toMatch(/kb-hide fixed/);
  });
});

describe("touch screens", () => {
  it("drop-downs get a 44px minimum and taps skip the double-tap zoom wait", () => {
    const css = read("src/app/globals.css");
    const coarse = css.slice(css.indexOf("TOUCH — size by pointer"), css.indexOf("MARKETING PAGE"));
    expect(coarse).toMatch(/select:not\(\[multiple\], \[size\]\) \{\s*min-height: 2\.75rem;/);
    expect(css).toMatch(/html \{\s*touch-action: manipulation;/);
  });

  it.each([
    "src/app/(dashboard)/admin/modules/modules-admin.tsx",
    "src/app/(dashboard)/admin/supervision/supervision-review.tsx",
    "src/app/(dashboard)/practice/supervision/supervision-log.tsx",
  ])("%s refreshes data after a save instead of reloading the page", (file) => {
    const src = read(file);
    expect(src).not.toContain("location.reload");
    expect(src).toContain("router.refresh()");
  });
});
