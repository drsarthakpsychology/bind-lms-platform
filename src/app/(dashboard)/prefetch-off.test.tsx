// @vitest-environment jsdom
import { render } from "@testing-library/react";
import { expect, it, vi } from "vitest";

vi.mock("next/link", () => ({
  default: ({ href, prefetch, children }: { href: string; prefetch?: boolean; children: React.ReactNode }) => (
    <a href={href} data-prefetch={String(prefetch)}>
      {children}
    </a>
  ),
}));

// Server code, not tried here.
vi.mock("./notifications/record-actions", () => ({ answerRecord: async () => null, changeRecord: async () => null }));
vi.mock("next/navigation", async (real) => ({ ...(await real<object>()), useRouter: () => ({ refresh: () => undefined }) }));

import { HomeBlocks } from "./dashboard/home-blocks";
import { NotificationsListV2 } from "./notifications/notifications-v2";

const ahead = () => Object.fromEntries([...document.querySelectorAll("a")].map((a) => [a.getAttribute("href"), a.dataset.prefetch]));

it("a list of messages fetches none of them ahead", () => {
  const row = (id: string) => ({ key: id, href: `/notifications/${id}`, from: "VIBHA team", title: id, when: "2 h ago", unread: true });
  render(<NotificationsListV2 rows={[row("a"), row("b")]} />);
  expect(ahead()).toEqual({ "/notifications/a": "false", "/notifications/b": "false" });
});

it("Today fetches My OPD ahead as before, but not Leave, Calls or Report a problem", () => {
  const clinic = { opd: { kind: "words" as const, title: "No day yet", meta: "" }, nextClass: null, scan: null, cases: null, team: null, leavesLeft: 2, note: null, form: null, logsDue: 0 };
  render(
    <HomeBlocks adminPreview={false} welcomeBack dateLine="Wed, 23 Dec" step={{ kind: "lecture", eyebrow: "Continue", title: "Mood", meta: null, href: "/courses/c/lessons/l", cta: "Resume" }} progress={null} allDone={false} goal={null} upNext={[]} tasksRow={null} sectionOff={false} clinic={clinic} help={{ open: true, call: null }} />,
  );
  expect(ahead()).toMatchObject({ "/leave": "false", "/calls?open=call": "false", "/calls?open=problem": "false", "/opd": "undefined", "/courses/c/lessons/l": "undefined" });
});
