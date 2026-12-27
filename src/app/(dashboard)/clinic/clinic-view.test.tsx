// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/clinic", useRouter: () => ({ push: vi.fn() }) }));
vi.mock("../_clinic/bridge", () => ({ loadMonth: vi.fn(async () => ({ ok: true, data: [] })), loadToday: vi.fn() }));

import { classTile } from "../dashboard/today-tiles";
import { ClinicView } from "./clinic-view";

type Props = Parameters<typeof ClinicView>[0];
const session = { id: "c9", date: "2027-01-03", start: "10:00", end: "13:00", kind: "class", title: "Class 9", status: "scheduled", place: "College", onlineLink: null, open: false, assigned: true, my: { status: "upcoming", inAt: null, outAt: null } };

it("Next class opens that day: its place and time, in its own month", async () => {
  const clinic = { opd: null, nextClass: classTile(session as never, "2026-12-28"), scan: null, cases: null, team: null, leavesLeft: 2, note: null, form: null, logsDue: 0 } as unknown as Props["clinic"];
  const view = (day?: string) => <ClinicView clinic={clinic} today={{ date: "2026-12-28", sessions: [] } as unknown as Props["today"]} days={[{ date: "2027-01-03", note: null, sessions: [session] }] as unknown as Props["days"]} error={null} day={day} />;
  const { rerender } = render(view());
  const href = screen.getByRole("link", { name: /Next class/ }).getAttribute("href")!;
  const url = new URL(href, "https://x.test");
  expect(url.pathname).toBe("/clinic");
  rerender(view(url.searchParams.get("day")!));
  await screen.findByRole("heading", { name: /January 2027/ });
  const day = document.getElementById(url.hash.slice(1))!;
  expect(day).toHaveTextContent("Class 9");
  expect(day).toHaveTextContent("College");
  expect(day).toHaveTextContent("10 am to 1 pm");
});
