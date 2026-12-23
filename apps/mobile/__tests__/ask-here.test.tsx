import * as web from "../../../src/lib/doubts/place";
import { mcqKey } from "../../../src/lib/study/test-grade";
import { askWords, placeLine, samePlace, studyKey, webPath, WRONG_TEXT } from "@/screens/doubts/place";
import { safeDoubt } from "@/admin/safe";
import { doubtListView } from "@/api/adapt-learn";

const place = { at: "quiz" as const, page: "Module 1", part: "1.1 Signs", path: "/study/m01/s1", q: { key: "k1", text: "Which one?", right: "B", pick: "C" }, wrong: true };

it("says and matches a place exactly as the website does", () => {
  expect(placeLine(place)).toBe(web.placeLine(place));
  expect(WRONG_TEXT).toBe(web.WRONG_TEXT);
  expect(samePlace(place, { ...place, path: "/x" })).toBe(web.samePlace(place, { ...place, path: "/x" }));
  for (const t of ["", "why", "a ".repeat(200)]) expect(askWords(t, true)).toEqual(web.askWords(t, true));
  expect(studyKey("m01@a", "What is affect?")).toBe(mcqKey("m01@a", { q: "What is affect?" }));
});

it("sends website addresses the website accepts", () => {
  for (const [app, path] of [
    ["/study/m01/s1", "/study/m01/s1"],
    ["/medicine/lithium", "/practice/medicines/lithium"],
    ["/casebook/a1", "/games/lab/cases/a1"],
  ] as const) {
    expect(webPath(app)).toBe(path);
    expect(web.safePath(path)).toBe(path);
  }
});

it("keeps the place and the answer the server sends, for the student and the admin", () => {
  const row = { id: "d1", title: "Why?", place, answer: { body: "Because.", by: "faculty" } };
  expect(doubtListView({ items: [row] }).items[0]).toMatchObject({ place, answer: { body: "Because.", by: "faculty" } });
  expect(safeDoubt({ ...row, replies: [] }).place).toEqual(place);
});
