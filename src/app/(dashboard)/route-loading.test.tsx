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
import Revise from "./revise/loading";
import PrepPlay from "./prep/smart/play/loading";
import Progress from "./progress/loading";
import Record from "./record/loading";
import Reflect from "./reflect/loading";
import Schedule from "./schedule/loading";
import Settings from "./settings/loading";
import StudyMap from "./study/map/loading";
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
  ["prep/[subject]", PrepSubject, "Exam practice"],
  ["prep/[subject]/[topic]", PrepTopic],
  ["prep/[subject]/long/[topic]", PrepLongTopic],
  ["prep/[subject]/long/[topic]/[id]", PrepLongOne],
  ["prep/interview", PrepInterview],
  ["prep/long", PrepLong, "Back to Exam practice"],
  ["prep/mock", PrepMock, "Back to Exam practice"],
  ["prep/mock/[spec]", PrepMockRun],
  ["prep/mock/result/[id]", PrepMockResult, "Back to Mock tests"],
  ["prep/saved", PrepSaved, "Back to Exam practice"],
  ["prep/smart/play", PrepPlay],
  ["progress", Progress, "Progress"],
  ["record", Record, "Your record"],
  ["reflect", Reflect, "Journal"],
  ["revise", Revise],
  ["schedule", Schedule, "Schedule"],
  ["settings", Settings, "Settings"],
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
  const show = (path: string) => render(<>{playShape(path)}</>).container;

  it("a game draws the game frame; list pages get a list, not three answer blocks", () => {
    expect(show("/practice/daily").querySelectorAll("li")).toHaveLength(0);
    expect(show("/games/quiz").querySelectorAll("li")).toHaveLength(0);
    const library = show("/practice/library");
    expect(library.textContent).toContain("Case library");
    expect(library.querySelectorAll("li").length).toBeGreaterThan(3);
    expect(show("/games/lab").querySelectorAll("li").length).toBeGreaterThan(3);
  });

  it("one medicine is a reading page with the way back", () => {
    expect(show("/practice/medicines/abc").textContent).toContain("Medicines");
  });
});
