// @vitest-environment jsdom
import type { ReactNode } from "react";
import { render } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));

import { UiV2 } from "@/components/ds/v2";
import { playShape } from "@/components/play/play-loading";

import Achievements from "./achievements/loading";
import Certificate from "./achievements/[id]/loading";
import Attendance from "./attendance/loading";
import Scan from "./attendance/scan/loading";
import Clinic from "./clinic/loading";
import Courses from "./courses/loading";
import Material from "./courses/[courseId]/materials/[materialId]/loading";
import Doubts from "./doubts/loading";
import Doubt from "./doubts/[id]/loading";
import Journey from "./journey/loading";
import League from "./leaderboard/loading";
import Overall from "./leaderboard/overall/loading";
import Shop from "./leaderboard/shop/loading";
import Leave from "./leave/loading";
import Me from "./me/loading";
import Notifications from "./notifications/loading";
import Opd from "./opd/loading";
import Notification from "./notifications/[id]/loading";
import Passport from "./passport/loading";
import Practise from "./practise/loading";
import Testing from "./practice/testing/loading";
import PrepSubject from "./prep/[subject]/loading";
import PrepTopic from "./prep/[subject]/[topic]/loading";
import PrepLongTopic from "./prep/[subject]/long/[topic]/loading";
import PrepLongOne from "./prep/[subject]/long/[topic]/[id]/loading";
import PrepInterview from "./prep/interview/loading";
import PrepLong from "./prep/long/loading";
import PrepMock from "./prep/mock/loading";
import PrepMockRun from "./prep/mock/[spec]/loading";
import PrepMockResult from "./prep/mock/result/[id]/loading";
import PrepSaved from "./prep/saved/loading";
import PrepSmart from "./prep/smart/loading";
import PrepQuizzes from "./prep/smart/quizzes/loading";
import PrepRevise from "./prep/smart/revise/loading";
import PrepWrong from "./prep/wrong/loading";
import Progress from "./progress/loading";
import Record from "./record/loading";
import Reflect from "./reflect/loading";
import Schedule from "./schedule/loading";
import Settings from "./settings/loading";
import StudyMap from "./study/map/loading";
import Team from "./team/loading";
import StudyMapPractice from "./study/map/practice/loading";
import Reference from "./study/reference/loading";
import ReferenceOne from "./study/reference/[slug]/loading";
import Psychopharm from "./tools/psychopharm/loading";
import Wall from "./wall/loading";

const ROUTES: [string, () => ReactNode, string?][] = [
  ["achievements", Achievements, "Certificates and badges"],
  ["achievements/[id]", Certificate, "Certificates"],
  ["attendance", Attendance, "My attendance"],
  ["attendance/scan", Scan, "Scan attendance"],
  ["clinic", Clinic, "Schedule today"],
  ["courses", Courses],
  ["materials/[materialId]", Material, "Opening the file"],
  ["doubts", Doubts, "Doubts"],
  ["doubts/[id]", Doubt, "Doubts"],
  ["journey", Journey, "My journey"],
  ["leaderboard", League],
  ["leaderboard/overall", Overall, "Leaderboard"],
  ["leaderboard/shop", Shop, "XP shop"],
  ["leave", Leave, "Leave"],
  ["me", Me],
  ["notifications", Notifications, "Notifications"],
  ["notifications/[id]", Notification, "Notifications"],
  ["opd", Opd, "My OPD days"],
  ["passport", Passport, "Skills passport"],
  ["practise", Practise, "Practise"],
  ["practice/testing", Testing, "Testing Lab"],
  ["prep/[subject]", PrepSubject, "Exam Prep"],
  ["prep/[subject]/[topic]", PrepTopic],
  ["prep/[subject]/long/[topic]", PrepLongTopic],
  ["prep/[subject]/long/[topic]/[id]", PrepLongOne],
  ["prep/interview", PrepInterview],
  ["prep/long", PrepLong, "Back to Exam Prep"],
  ["prep/mock", PrepMock, "Back to Exam Prep"],
  ["prep/mock/[spec]", PrepMockRun],
  ["prep/mock/result/[id]", PrepMockResult, "Back to Mock tests"],
  ["prep/saved", PrepSaved, "Back to Exam Prep"],
  ["prep/smart", PrepSmart, "Smart practice"],
  ["prep/smart/quizzes", PrepQuizzes],
  ["prep/smart/revise", PrepRevise],
  ["prep/wrong", PrepWrong, "Back to Exam Prep"],
  ["progress", Progress, "Progress"],
  ["record", Record, "Your record"],
  ["reflect", Reflect, "Journal"],
  ["schedule", Schedule, "Schedule"],
  ["settings", Settings, "Settings"],
  ["team", Team, "My team"],
  ["study/map", StudyMap, "What you know, and what to fix"],
  ["study/map/practice", StudyMapPractice],
  ["study/reference", Reference, "One-page summaries"],
  ["study/reference/[slug]", ReferenceOne, "Back to Quick Notes"],
  ["tools/psychopharm", Psychopharm],
  ["wall", Wall, "Wall"],
];

describe("route loading files take their page's shape", () => {
  it.each(ROUTES)("%s: busy, calm (no pulse, no spinner), real words where the address gives them", (_name, Loading, words) => {
    const { container } = render(<UiV2 on>{Loading()}</UiV2>);
    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();
    expect(container.innerHTML).not.toMatch(/animate-pulse|animate-spin/);
    if (words) expect(container.textContent).toContain(words);
  });

  it("no student text in these files uses a long dash or the word Loading on screen", () => {
    for (const [name] of ROUTES) {
      const file = name === "materials/[materialId]" ? "courses/[courseId]/materials/[materialId]" : name;
      const src = readFileSync(join(__dirname, file, "loading.tsx"), "utf8");
      expect(src, name).not.toMatch(/[–—]/);
      expect(src, name).not.toMatch(/>\s*Loading/);
    }
  });
});

describe("play loading picks a shape by address", () => {
  const html = (path: string) => render(<>{playShape(path, "/practice", "Practice", 1)}</>).container.innerHTML;

  it("the hub draws the hub, a game draws the game frame", () => {
    expect(html("/practice")).toContain("Practice");
    expect(html("/practice/daily")).not.toContain("Practice");
  });

  it("list pages under the hub get a list, not three answer blocks", () => {
    const game = render(<>{playShape("/practice/daily", "/practice", "Practice", 1)}</>).container;
    const library = render(<>{playShape("/practice/library", "/practice", "Practice", 1)}</>).container;
    expect(library.textContent).toContain("Case library");
    expect(library.querySelectorAll("li").length).toBeGreaterThan(3);
    expect(game.querySelectorAll("li")).toHaveLength(0);
    expect(render(<>{playShape("/games/lab", "/games", "Games", 2)}</>).container.querySelectorAll("li").length).toBeGreaterThan(3);
  });

  it("one medicine is a reading page with the way back", () => {
    expect(render(<>{playShape("/practice/medicines/abc", "/practice", "Practice", 1)}</>).container.textContent).toContain("Medicines");
  });
});
