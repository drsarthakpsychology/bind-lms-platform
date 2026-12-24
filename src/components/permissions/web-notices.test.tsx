// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

const d = vi.hoisted(() => ({ kind: "iphone", installed: false, inApp: false }));
vi.mock("@/lib/device", () => ({ useDevice: () => d }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh() {} }) }));
vi.mock("@/app/(dashboard)/settings/web-notice-actions", () => ({ saveWebNotices: async () => true, stopWebNotices: async () => true }));
import { StudyReminder } from "@/components/settings/study-reminder";
import { noticesOffWords, WebNotices } from "./web-notices";
vi.mock("@/app/(dashboard)/settings/reminder-actions", () => ({ saveStudyReminder: async () => true }));

afterEach(cleanup);

it("an iPhone in Safari gets the Home Screen steps, not a switch that cannot work", () => {
  render(<ul><WebNotices serverKey="BAAA" /></ul>);
  expect(screen.getByText(/Add to Home Screen/)).toBeTruthy();
  expect(screen.queryByRole("button")).toBeNull();
});
it("a browser that cannot show notices says so and has no switch", async () => {
  Object.assign(d, { kind: "android", installed: false });
  render(<ul><WebNotices serverKey="BAAA" /></ul>);
  expect(await screen.findByText(/This browser cannot show them/)).toBeTruthy();
  expect(screen.queryByRole("button")).toBeNull();
  expect(noticesOffWords({ kind: "iphone", installed: true, inApp: false })).toMatch(/Settings, Notifications, VIBHA/);
});
it("the study reminder points to what works here", () => {
  const { rerender } = render(<StudyReminder on time="19:00" phone={false} web />);
  expect(screen.getByText(/Turn on Notices/)).toBeTruthy();
  rerender(<StudyReminder on time="19:00" phone web />);
  expect(screen.queryByText(/Turn on Notices/)).toBeNull();
});
