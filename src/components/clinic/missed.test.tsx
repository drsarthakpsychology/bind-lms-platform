// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => undefined }) }));

import { GetHelp } from "@/components/calls/get-help";
import { catchUp, isMissed, latestMiss } from "@/lib/clinic/missed";
import type { ClinicMySession } from "@/lib/clinic/types";
import { AttendanceList } from "./attendance-view";
import { MissedRow, SessionRow } from "./sessions";

type Over = Partial<Omit<ClinicMySession, "my">> & { my?: Partial<ClinicMySession["my"]> };
const cls = ({ my, ...over }: Over = {}): ClinicMySession => ({
  id: "s1", cohortIds: ["c1"], date: "2026-12-16", start: "11:00", end: "13:00", kind: "class", title: "Mood", place: null, onlineLink: null, compulsory: true, status: "scheduled", origin: "one_off", note: null, movedFrom: null, batch: null, required: true, assigned: false, open: false,
  ...over,
  my: { status: "absent", inAt: null, outAt: null, late: false, minutes: null, leaveId: null, earlyLeaveAt: null, ...my },
});
const href = (name: string | RegExp) => screen.getByRole("link", { name }).getAttribute("href");

describe("a missed class on the website", () => {
  it("watch the recording when one is linked, else all lectures", () => {
    const { unmount } = render(<ul><SessionRow s={cls({ recordingLessonId: "l1", recordingCourseId: "k1" })} /></ul>);
    expect(href("Watch the recording")).toBe("/courses/k1/lessons/l1");
    expect(screen.queryByText("All lectures")).toBeNull();
    unmount();
    render(<ul><SessionRow s={cls()} /></ul>);
    expect(href("All lectures")).toBe("/courses");
    expect(catchUp({ recordingLessonId: "l1" }).word).toBe("All lectures");
  });

  it("'Were you there?' opens the message page with the class filled in", () => {
    const { unmount } = render(<ul><SessionRow s={cls()} /></ul>);
    const u = new URL(href(/Were you there/)!, "https://x.test");
    expect([u.pathname, u.searchParams.get("open"), u.searchParams.get("about")]).toEqual(["/calls", "problem", "session"]);
    const what = u.searchParams.get("what")!;
    expect(what).toBe("Mood, Wed 16 Dec at 11 am");
    unmount();
    render(<GetHelp data={null} today="2026-12-17" open="problem" wasThere={what} actions={{ book: vi.fn(), cancel: vi.fn(), problem: vi.fn() }} />);
    expect(screen.getByDisplayValue(/^I was in this session: Mood, Wed 16 Dec at 11 am\./)).toBeTruthy();
    expect(screen.getByRole("radio", { name: "Attendance or leave" })).toBeChecked();
  });

  it("nothing of it for who was there, has leave, is counted online, need not come, or for an OPD day", () => {
    for (const s of [cls({ my: { status: "present", inAt: "2026-12-16T05:30:00Z" } }), cls({ my: { status: "on_leave" } }), cls({ my: { onlineHeld: true } }), cls({ required: false, my: { status: "not_required" } }), cls({ kind: "opd_morning", batch: "morning" }), cls({ status: "cancelled" }), cls({ my: { status: "upcoming" } })]) {
      expect(isMissed(s)).toBe(false);
      const { unmount } = render(<ul><SessionRow s={s} /></ul>);
      expect(screen.queryByText(/Were you there|All lectures|Watch the recording/)).toBeNull();
      unmount();
    }
    // Check-in was closed before the end.
    expect(isMissed(cls({ my: { status: "upcoming" }, checkIn: { state: "ended", at: "", line: "Over" } }))).toBe(true);
  });

  it("Today names the newest miss of the last 7 days", () => {
    const list = [cls({ id: "old", date: "2026-12-09" }), cls({ id: "a", date: "2026-12-14" }), cls({ id: "b", date: "2026-12-16" }), cls({ id: "opd", date: "2026-12-17", kind: "opd_morning" })];
    expect(latestMiss(list, "2026-12-17")?.id).toBe("b");
    expect(latestMiss(list.slice(0, 1), "2026-12-16")?.id).toBe("old");
    expect(latestMiss(list.slice(0, 1), "2026-12-17")).toBeNull();
    render(<MissedRow s={cls()} today="2026-12-17" />);
    expect(screen.getByRole("link").textContent).toBe("You missed MoodYesterday. Catch up, or say that you were there");
    expect(href(/You missed/)).toBe("/schedule?start=2026-12-16");
  });

  it("My attendance leads from a missed class to its day", () => {
    render(<AttendanceList sessions={[cls(), cls({ id: "s2", title: "Anxiety", my: { status: "present", inAt: "2026-12-16T05:30:00Z" } })]} />);
    expect(href("Mood")).toBe("/schedule?start=2026-12-16");
    expect(screen.queryByRole("link", { name: "Anxiety" })).toBeNull();
  });
});
