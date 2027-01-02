// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ answer: vi.fn(async () => null), change: vi.fn(async () => null) }));
vi.mock("./record-actions", () => ({ answerRecord: h.answer, changeRecord: h.change }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => undefined, push: () => undefined }), usePathname: () => "/notifications" }));

import type { TodayRecord } from "@/lib/app-api/contract-today";
import { NotificationsListV2 } from "./notifications-v2";
import { RecordList, RecordPageView } from "./record-view";
import { dayTitle, whenWords } from "./record-words";

const ID = "1eaf0000-0000-4000-8000-000000000001";
const r: TodayRecord = { key: `leave:${ID}`, kind: "leave", who: { userId: "u", name: "Riya Shah", roll: null }, title: "Riya Shah asked for OPD leave", what: "Evening OPD, Tue, 5 Jan", words: "Fever.", askedAt: "2027-01-01T05:00:00Z", state: "yes", word: "Accepted", line: "You accepted this.", at: "2027-01-02T04:42:00Z", note: "Get well.", files: [], change: { path: "/admin/today/decide", body: {}, tells: true }, web: "/admin/clinic/requests" };
const back = { href: "/notifications", label: "Notifications" };
beforeEach(() => vi.clearAllMocks());

it("an answered one shows who, what, the decision and the note, and only Change", async () => {
  render(<RecordPageView r={r} canWrite back={back} />);
  for (const t of [r.title, r.what!, "“Fever.”", "Get well."]) expect(screen.getByText(t)).toBeTruthy();
  expect(screen.getByText(/^You accepted this\. .*10:12 am$/)).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Accept" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Change" }));
  fireEvent.click(screen.getByRole("button", { name: "Yes, change it" }));
  await waitFor(() => expect(h.change).toHaveBeenCalledWith(r.key));
});
it("one who only looks gets no button, and a deleted one says so", () => {
  const v = render(<RecordPageView r={r} canWrite={false} back={back} />);
  expect(screen.queryByRole("button", { name: "Change" })).toBeNull();
  v.rerender(<RecordPageView r={undefined} canWrite back={back} />);
  expect(screen.getByText("This was deleted")).toBeTruthy();
});
it("an open request has Accept and Decline, other kinds one way to their page", async () => {
  const v = render(<RecordPageView r={{ ...r, state: "waiting", word: "Waiting", line: null, at: null, note: null, change: null }} canWrite back={back} />);
  fireEvent.click(screen.getByRole("button", { name: "Accept" }));
  await waitFor(() => expect(h.answer).toHaveBeenCalledWith(r.key, true));
  v.rerender(<RecordPageView r={{ ...r, key: `course:${ID}`, kind: "letter", state: "waiting", change: null, web: "/admin/credentials/requests" }} canWrite back={back} />);
  expect(screen.getByRole("link", { name: "Answer it" }).getAttribute("href")).toBe("/admin/credentials/requests");
});
it("the list: a word for what is handled, two buttons for what waits, small titles by day", () => {
  const row = { href: "/notifications/a", from: "VIBHA team", title: "Riya Shah asked for OPD leave", when: "2 h ago", unread: false };
  render(<NotificationsListV2 rows={[{ ...row, key: "a", group: "Today", answer: { key: r.key, name: "Riya Shah" } }, { ...row, key: "b", group: "Today", word: "Accepted" }, { ...row, key: "c", group: "Earlier", word: "Sent back" }]} />);
  expect(screen.getAllByRole("heading").map((x) => x.textContent)).toEqual(["Today", "Earlier"]);
  expect([screen.getByText("Accepted"), screen.getByText("Sent back"), screen.getByRole("button", { name: "Accept" })]).toHaveLength(3);
  expect(screen.getByRole("link", { name: "Decline" }).getAttribute("href")).toBe("/notifications/a?no=1");
});
it("Done says who decided, and opens the record", () => {
  render(<RecordList records={[{ ...r, line: "Meera accepted this." }]} grouped label="Done" />);
  expect(screen.getByText(/^Meera accepted this\./)).toBeTruthy();
  expect(screen.getByRole("link").getAttribute("href")).toBe(`/notifications/record?key=${encodeURIComponent(r.key)}`);
});
it("words for a time, in India", () => {
  const now = Date.parse("2027-01-02T06:00:00Z");
  expect(whenWords("2027-01-02T04:42:00Z", now)).toBe("Today 10:12 am");
  expect(["2027-01-02T04:42:00Z", "2027-01-01T04:42:00Z", "2026-12-28T04:42:00Z", "2026-12-01T04:42:00Z"].map((x) => dayTitle(x, now))).toEqual(["Today", "Yesterday", "This week", "Earlier"]);
});
