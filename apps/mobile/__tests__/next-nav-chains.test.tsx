/**
 * The way through the new app, tried with the real addresses of app-next and the real router: every press goes where it
 * says and Back returns to where it came from. The pages themselves are empty here; scripts/nav-walk.py presses the real ones.
 */
import { act } from "@testing-library/react-native";
import { Stack, Tabs, useIsFocused, useNavigationContainerRef } from "expo-router";
import { renderRouter } from "expo-router/testing-library";
import { readdirSync } from "fs";
import { join, relative } from "path";
import * as React from "react";
import { BackHandler, Text } from "react-native";

import { resetPushOnce } from "@/api/prefetch";
import { useBack } from "@/next/kit/back";
import { nextHref } from "@/next/nav/links";
import { backFromLink, giveNav, goBack, leaveTo, open, openTab, toSide } from "@/next/nav/open";
import { parentOf } from "@/next/nav/place";
import { ROUTES } from "@/next/nav/routes";

jest.unmock("expo-router");
const ROOT = join(__dirname, "../app-next");
const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? files(join(dir, f.name)) : [relative(ROOT, join(dir, f.name))]));
const closed: string[] = [];
function Page() {
  return <Text>page</Text>;
}
/** A list where he picks people: Back stops the picking first, but only while the list is in front. */
function Picking() {
  useBack(true, () => void closed.push("picking"));
  return <Text>{useIsFocused() ? "front" : "behind"}</Text>;
}
function Root() {
  const ref = useNavigationContainerRef();
  React.useEffect(() => giveNav(ref as never), [ref]);
  return <Stack />;
}
const tabs = () => <Tabs backBehavior="history" />;
const APP = Object.fromEntries(
  files(ROOT)
    .filter((f) => f.endsWith(".tsx") && !f.startsWith("+native"))
    .map((f) => f.replace(/\.tsx$/, ""))
    .map((f) => [f, f === "_layout" ? Root : f === "(admin)/_layout" ? () => <Stack /> : f.endsWith("_layout") && f !== "(visitor)/_layout" ? tabs : f.endsWith("_layout") ? () => <Stack /> : f === "(admin)/admin/enquiries" ? Picking : Page]),
);
type R = Awaited<ReturnType<typeof renderRouter>>;
const start = async (at: string): Promise<R> => {
  resetPushOnce();
  closed.length = 0;
  return renderRouter(APP as never, { initialUrl: at });
};
const go = (fn: () => unknown) =>
  act(async () => {
    fn();
    jest.advanceTimersByTime(2000);
  });
/** The router keeps the id of a page also on the side that holds it: that is not part of the address. */
const here = (r: R) => r.getPathnameWithParams().replace(/([?&])id=[^&]*&?/, "$1").replace(/[?&]$/, "");
const back = async (r: R) => {
  await go(() => goBack());
  return here(r);
};
/** How many pages lie on each other, over all sides. */
type P = { index: number; routes: { name: string; state?: P }[] };
const pages = (r: R): string[] => {
  const walk = (s: P): string[] => s.routes.slice(0, s.index + 1).flatMap((x) => (x.state && x.name !== "(tabs)" && x.name !== "(student)" ? walk(x.state) : [x.name]));
  const all = r.getRouterState() as unknown as P;
  return walk(all.routes[0]!.name === "__root" ? all.routes[0]!.state! : all);
};

const CODE = "/admin/session/s1/code";
describe("the code and who is in", () => {
  it.each(["/admin/home", "/admin/opd", "/admin/teaching"])("from %s", async (tab) => {
    const r = await start("/admin/home");
    await go(() => openTab(tab));
    await go(() => open(CODE));
    expect(here(r)).toBe(CODE);
    await go(() => leaveTo("/admin/session/s1"));
    expect(here(r)).toBe("/admin/session/s1");
    expect(await back(r)).toBe(tab);
  });
  it("from the session itself: the session is there once", async () => {
    const r = await start("/admin/home");
    await go(() => openTab("/admin/teaching"));
    await go(() => open("/admin/session/s1"));
    await go(() => open(CODE));
    await go(() => leaveTo("/admin/session/s1?ask=hand.1"));
    expect(here(r)).toBe("/admin/session/s1?ask=hand.1");
    expect(await back(r)).toBe("/admin/teaching");
  });
  it("from the page of another session: that page stays behind", async () => {
    const r = await start("/admin/home");
    await go(() => open("/admin/session/s2"));
    await go(() => open(CODE));
    await go(() => leaveTo("/admin/session/s1"));
    expect(here(r)).toBe("/admin/session/s1");
    expect(await back(r)).toBe("/admin/session/s2");
    expect(await back(r)).toBe("/admin/home");
  });
  it("from a notice", async () => {
    const r = await start("/admin/home");
    await go(() => openTab("/admin/messages"));
    await go(() => open("/notifications"));
    await go(() => open(CODE));
    await go(() => leaveTo("/admin/session/s1"));
    expect(here(r)).toBe("/admin/session/s1");
    expect(await back(r)).toBe("/notifications");
    expect(await back(r)).toBe("/admin/messages");
  });
  it("from a notice that started the app: Back opens the session, then Teaching", async () => {
    const r = await start(CODE);
    await go(() => backFromLink(CODE, "/admin/home"));
    expect(here(r)).toBe("/admin/session/s1");
    await go(() => backFromLink("/admin/session/s1", "/admin/home"));
    expect(here(r)).toBe("/admin/teaching");
    expect(backFromLink("/admin/teaching", "/admin/home")).toBe(false);
  });
});

describe("first pages", () => {
  it("a running OPD on Today opens the OPD tab, Back is Today", async () => {
    const r = await start("/admin/home");
    await go(() => open("/admin/opd?date=2026-12-27&half=evening"));
    expect(here(r)).toBe("/admin/opd?date=2026-12-27&half=evening");
    expect(pages(r)).toHaveLength(1);
    expect(await back(r)).toBe("/admin/home");
  });
  it("Back returns to the tab he came from, not to Today", async () => {
    const r = await start("/admin/home");
    await go(() => openTab("/admin/teaching"));
    await go(() => openTab("/admin/messages"));
    expect(await back(r)).toBe("/admin/teaching");
  });
  it("the students of a batch, and Back to the batch", async () => {
    const r = await start("/admin/home");
    await go(() => open("/admin/more"));
    await go(() => open("/admin/batch/b1"));
    await go(() => open("/admin/students?batch=b1"));
    expect(here(r)).toBe("/admin/students?batch=b1");
    expect(await back(r)).toBe("/admin/batch/b1");
    expect(await back(r)).toBe("/admin/more");
  });
  it.each(["/admin/opd", "/admin/home"])("a press on a tab puts everything away: %s", async (to) => {
    const r = await start("/admin/home");
    await go(() => open("/search"));
    await go(() => open("/admin/batch/b1"));
    await go(() => open("/admin/students?batch=b1"));
    await go(() => openTab(to));
    expect(here(r)).toBe(to);
    expect(pages(r)).toHaveLength(1);
  });
  it("Back to Today from deep inside leaves nothing above it", async () => {
    const r = await start("/home");
    await go(() => openTab("/clinic"));
    await go(() => open("/clinic/papers?day=v1"));
    await go(() => open("/clinic/reflection/c1"));
    await go(() => openTab("/home"));
    expect(here(r)).toBe("/home");
    expect(pages(r)).toHaveLength(1);
  });
  it("works also when a link opened the page alone", async () => {
    const r = await start("/clinic/papers?day=v1");
    await go(() => openTab("/home"));
    expect(here(r)).toBe("/home");
    expect(pages(r)).toHaveLength(1);
  });
});

describe("pages above", () => {
  it("the same address is not there twice, and Back still leads to where the press was", async () => {
    const r = await start("/admin/home");
    await go(() => open("/admin/student/a"));
    await go(() => open("/admin/student/a/cases"));
    await go(() => open("/admin/paper/p1"));
    await go(() => open("/admin/student/a"));
    expect(here(r)).toBe("/admin/student/a");
    expect(pages(r)).toHaveLength(4);
    expect(await back(r)).toBe("/admin/paper/p1");
    expect(await back(r)).toBe("/admin/student/a/cases");
    expect(await back(r)).toBe("/admin/home");
  });
  it("another student or another message is another page", async () => {
    const r = await start("/admin/home");
    await go(() => open("/admin/message/new?to=a"));
    await go(() => open("/admin/message/new?to=b"));
    expect(await back(r)).toBe("/admin/message/new?to=a");
  });
  it("leaveTo goes back to a page that is behind, else takes the place", async () => {
    const r = await start("/home");
    await go(() => open("/doubts"));
    await go(() => open("/doubts/ask"));
    await go(() => leaveTo("/doubts"));
    expect(here(r)).toBe("/doubts");
    expect(await back(r)).toBe("/home");
    await go(() => open("/doubts/ask"));
    await go(() => leaveTo("/doubts"));
    expect(await back(r)).toBe("/home");
  });
  it("search, a student, and Back to the search", async () => {
    const r = await start("/admin/home");
    await go(() => openTab("/admin/messages"));
    await go(() => open("/search"));
    await go(() => open("/admin/student/a"));
    await go(() => open("/admin/student/a/days"));
    expect(await back(r)).toBe("/admin/student/a");
    expect(await back(r)).toBe("/search");
    expect(await back(r)).toBe("/admin/messages");
  });
  it("looking as a student and Back: the admin side stands where it was", async () => {
    const r = await start("/admin/home");
    await go(() => openTab("/admin/teaching"));
    await go(() => open("/admin/as-student"));
    await go(() => open("/home"));
    await go(() => openTab("/clinic"));
    await go(() => open("/clinic/cases"));
    await go(() => toSide("(admin)"));
    expect(here(r)).toBe("/admin/as-student");
    expect(await back(r)).toBe("/admin/teaching");
  });
});

it("a list that is picking hears Android's Back only while it is in front", async () => {
  const heard: (() => boolean | null | undefined)[] = [];
  const spy = jest.spyOn(BackHandler, "addEventListener").mockImplementation((_e, fn) => {
    heard.push(fn as () => boolean);
    return { remove: () => void heard.splice(heard.indexOf(fn as () => boolean), 1) } as never;
  });
  const press = () => [...heard].reverse().some((f) => f());
  await start("/admin/home");
  await go(() => open("/admin/enquiries"));
  await go(press);
  expect(closed).toEqual(["picking"]);
  await go(() => open("/admin/message/new?to=a"));
  closed.length = 0;
  await go(press);
  expect(closed).toEqual([]);
  spy.mockRestore();
});

describe("addresses of today's app", () => {
  const pages = Object.keys(APP).filter((f) => !f.endsWith("_layout")).map((f) => new RegExp(`^/${f.split("/").filter((w) => !/^\(.*\)$/.test(w)).join("/").replace(/(^|\/)index$/, "").replace(/\[[^\]]+\]/g, "[^/]+")}$`));
  const old = files(join(__dirname, "../app")).filter((f) => f.endsWith(".tsx") && !/_layout|\+/.test(f)).map((f) => `/${f.replace(/^\.\.\/app\//, "").replace(/\.tsx$/, "").split("/").filter((w) => !/^\(.*\)$/.test(w)).join("/").replace(/(^|\/)index$/, "").replace(/\[[^\]]+\]/g, "x1")}`);
  it("each of them opens a page that is there", () => {
    expect(old.length).toBeGreaterThan(100);
    expect(old.filter((at) => !pages.some((p) => p.test(nextHref(at).split("?")[0]!)))).toEqual([]);
  });
  it("only what has no place of its own lands on Today", () => {
    expect(old.filter((at) => at !== "/admin/home" && nextHref(at) === "/admin/home")).toEqual([]);
  });
  it("modules and notes", () => {
    expect(nextHref("/library?side=modules")).toBe("/study");
    expect(nextHref("/library?side=notes")).toBe("/notes");
  });
});

describe("the page an address belongs to", () => {
  it.each([
    ["/admin/session/s1/code", "/admin/session/s1"],
    ["/admin/student/a/days", "/admin/student/a"],
    ["/admin/lecture/l1/task", "/admin/lecture/l1"],
    ["/study/m1/s2", "/study/m1"],
    ["/prep/set?subject=a", "/prep"],
    ["/lecture/l1?tab=notes", "/learn"],
    ["/notifications", "/home"],
  ])("%s", (at, to) => expect(parentOf(at, "/home")).toBe(to));
  it("every page has one, and it is a page of the app", () => {
    for (const r of ROUTES) {
      const at = r.at.replace(/\[[^\]]+\]/g, "x");
      if (r.tab) expect(parentOf(at, "/home")).toBeNull();
      else {
        const seen = new Set([at]);
        for (let p = parentOf(at, "/home"); p; p = parentOf(p, "/home")) {
          expect(seen.has(p)).toBe(false);
          seen.add(p);
        }
      }
    }
  });
});
