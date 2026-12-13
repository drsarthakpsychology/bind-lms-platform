import { router } from "expo-router";

import { MEDICINES_WEB } from "@/library/list";
import type { PractiseHubData, PractiseRow } from "@/practise/contract";
import { byLevel, INVESTIGATE_ROW, openRow, ownScreens } from "@/practise/hub";

describe("Investigate any case opens the app's own screen", () => {
  // What the server sends today: an id made from the website link, play "web".
  const row: PractiseRow = { id: INVESTIGATE_ROW, title: "Investigate any case", meta: null, kind: "case", target: { screen: "practice", web: "/practice/daily?investigate=1" } as PractiseRow["target"], trailing: null, locked: false, play: "web" };
  const hub = { v: 1, cases: [row], games: [], prep: [], boards: [], newCases: { practice: null, games: null }, resume: null } as unknown as PractiseHubData;

  it("the row id matches the one the server builds from the website link", () => {
    expect(INVESTIGATE_ROW).toBe("/practice/daily?investigate=1".split("/").filter(Boolean).pop());
  });

  it("is drawn as an app row, not a website row, and sits with the cases", () => {
    const mine = ownScreens(hub)!;
    expect(mine.cases[0]!.play).toBe("native");
    expect(byLevel(mine).cases.map((r) => r.id)).toContain(INVESTIGATE_ROW);
  });

  it("a tap pushes the native path and never opens the browser", () => {
    (router.push as jest.Mock).mockClear();
    openRow(row);
    expect(router.push).toHaveBeenLastCalledWith("/case/investigate");
  });
});

describe("the medicine list's fallback link", () => {
  it("points at the medicines page the website has", () => {
    expect(MEDICINES_WEB).toBe("/practice/medicines");
  });
});
