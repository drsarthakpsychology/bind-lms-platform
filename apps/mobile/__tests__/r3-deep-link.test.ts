import { forgetLink, linkOf, rememberLink, takeLink } from "@/nav/guard";

afterEach(() => forgetLink());

describe("a link opened while signed out opens after sign-in (app-10)", () => {
  it("is kept on a signed-out start and given back once", () => {
    rememberLink({ prev: null, phase: "visitor", top: "lecture", path: "/lecture/abc" });
    expect(takeLink()).toBe("/lecture/abc");
    expect(takeLink()).toBeNull();
  });

  it("is never the last person's screen after a sign-out from inside the app", () => {
    rememberLink({ prev: "ready", phase: "visitor", top: "(student)", path: "/notes/private" });
    expect(takeLink()).toBeNull();
  });

  it("ignores the visitor screens and goes stale after a while", () => {
    rememberLink({ prev: "visitor", phase: "visitor", top: "(visitor)", path: "/welcome" });
    expect(takeLink()).toBeNull();
    rememberLink({ prev: "visitor", phase: "visitor", top: "lecture", path: "/lecture/x", now: 0 });
    expect(takeLink(60 * 60_000)).toBeNull();
  });
});

describe("the remembered link is the whole link, and only a real place", () => {
  it("keeps the query, without repeating the route's own path parts", () => {
    expect(linkOf("/lecture/abc", { lessonId: "abc", t: "120" }, ["lecture", "[lessonId]"])).toBe("/lecture/abc?t=120");
    expect(linkOf("/study/m1/s2", { moduleId: "m1", sectionId: "s2" }, ["study", "[moduleId]", "[sectionId]"])).toBe("/study/m1/s2");
    rememberLink({ prev: null, phase: "visitor", top: "lecture", path: "/lecture/abc?t=120", segments: ["lecture", "[lessonId]"] });
    expect(takeLink()).toBe("/lecture/abc?t=120");
  });

  it("never remembers the not-found page", () => {
    rememberLink({ prev: null, phase: "visitor", top: "+not-found", path: "/nope", segments: ["+not-found"] });
    expect(takeLink()).toBeNull();
    rememberLink({ prev: null, phase: "visitor", top: "[...unmatched]", path: "/nope/x", segments: ["[...unmatched]"] });
    expect(takeLink()).toBeNull();
  });
});
