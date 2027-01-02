/** Later in Messages goes to the server, also when it was kept on this phone only; and where a notice leads. */
const mockKept: Record<string, string> = {};
jest.mock("@/lib/storage", () => {
  const real = jest.requireActual("@/lib/storage");
  return { ...real, prefs: { get: async (k: string) => mockKept[k] ?? null, set: async (k: string, v: string) => void (mockKept[k] = v), remove: async (k: string) => void delete mockKept[k] } };
});
import { renderHook, waitFor } from "@testing-library/react-native";
import { QueryClientProvider } from "@tanstack/react-query";
import * as React from "react";

import { queryClient } from "@/api/queries";
import { api } from "@/auth";
import { bringTalkBack, sendAsides, useTalks } from "@/next/messages/waits";
import type { Talk } from "@/next/messages/talks";
import { noticeHref } from "@/next/nav/links";
import { noticeHref as adminNotice } from "@/next/today/notices";
import { hrefFromPush, readByTap } from "@/push";
import { toAppTarget } from "../../../src/lib/app-api/target";

jest.mock("@/next/api/today", () => ({ useTodayNow: () => ({ data: undefined }), goneToo: {} }));
jest.mock("@/next/api/messages", () => ({ ...jest.requireActual("@/next/api/messages"), useInbox: () => ({ data: { talks: [], missing: [], canWrite: true, batches: [] } }) }));

const KEY = "vibha.next.talks-later.v1";
const soon = new Date(Date.now() + 3_600_000).toISOString();

test("what this phone kept alone is sent, stays while the server cannot be reached, and Bring it back is sent too", async () => {
  mockKept[KEY] = JSON.stringify({ "doubt.d1": { until: soon, at: "2026-12-27T05:00:00Z" } });
  const post = jest.spyOn(api, "post").mockRejectedValueOnce(new Error("no internet")).mockResolvedValue({ saved: true } as never);
  jest.spyOn(api, "get").mockResolvedValue({ v: 1, ready: true, items: [] } as never);
  await renderHook(() => useTalks(), { wrapper: ({ children }: { children: React.ReactNode }) => React.createElement(QueryClientProvider, { client: queryClient }, children) });
  await waitFor(() => expect(post).toHaveBeenCalledTimes(1));
  await waitFor(() => expect(mockKept[KEY]).toContain("doubt.d1"));
  await sendAsides();
  await sendAsides();
  expect(post).toHaveBeenLastCalledWith("/admin/messages/later", { key: "doubt:d1", until: soon, at: "2026-12-27T05:00:00Z" });
  await waitFor(() => expect(mockKept[KEY]).toBe("{}"));
  bringTalkBack({ key: "doubt.d1" } as Talk);
  await waitFor(() => expect(post).toHaveBeenLastCalledWith("/admin/messages/later", expect.objectContaining({ key: "doubt:d1", until: null })));
});

test("a thing opened from a notice knows it, so its answer leads to the list; a list stays a list", () => {
  expect(noticeHref("/admin/doubt/d1")).toBe("/admin/conversation/d1?from=notice");
  expect(noticeHref("/admin/paper/p1?name=Asha")).toBe("/admin/paper/p1?name=Asha&from=notice");
  expect(noticeHref("/admin/doubts?view=open")).toBe("/admin/messages?view=open");
});

test("a notice opens the exact thing: the concern where he answers it, the call, the batch", () => {
  // From the bell.
  expect(adminNotice(toAppTarget("/doubts/d1"))).toBe("/admin/conversation/d1?from=notice");
  expect(adminNotice(toAppTarget("/admin/calls?call=c1"))).toBe("/admin/conversation/call.c1?from=notice");
  expect(adminNotice(toAppTarget("/admin/calls"))).toBe("/admin/queue?kind=call");
  expect(adminNotice(toAppTarget("/admin/clinic/requests?cohort=b1"))).toBe("/admin/queue?first=requests&batch=b1");
  expect(adminNotice(toAppTarget("/admin/clinic/opd-board/papers?cohort=b1"))).toBe("/admin/waiting?kind=paper&batch=b1");
  expect(adminNotice(toAppTarget("/admin/doubts?view=reported"))).toBe("/admin/queue?kind=doubtReport");
  expect(adminNotice(toAppTarget("/admin/remove"))).toBe("/admin/queue?kind=deletion");
  expect(adminNotice(toAppTarget("/notifications/n1"))).toBeNull();
  // From the phone: the same places.
  const push = (web: string, more: object = {}) => noticeHref(hrefFromPush({ notificationId: "n1", type: "message", target: toAppTarget(web), ...more }));
  expect(push("/doubts/d1", { admin: "new_doubt", id: "d1" })).toBe("/admin/conversation/d1?from=notice");
  expect(push("/admin/calls?call=c1")).toBe("/admin/conversation/call.c1?from=notice");
  expect(push("/admin/clinic/requests?cohort=b1", { admin: "requests_waiting", id: "b1" })).toBe("/admin/queue?first=requests&batch=b1");
  expect(push("/admin/clinic/opd-board/papers?cohort=b1", { admin: "case_pdfs", id: "b1" })).toBe("/admin/waiting?kind=paper&batch=b1");
  expect(push("/admin/remove")).toBe("/admin/queue?kind=deletion");
  // A student.
  expect(push("/doubts/d1")).toBe("/doubt/d1");
  expect(push("/calls?call=c1")).toBe("/calls?call=c1");
  expect(push("/opd?view=papers")).toBe("/clinic/papers");
  expect(push("/notifications/n1")).toBe("/notification/n1");
});

test("a tap that opens the thing itself reads its notice too; the notice's own page does that by itself", () => {
  const get = jest.spyOn(api, "get").mockResolvedValue({} as never);
  get.mockClear();
  readByTap({ notificationId: "n1" }, "/notification/n1");
  readByTap({ notificationId: "" }, "/doubt/d1");
  expect(get).not.toHaveBeenCalled();
  readByTap({ notificationId: "n1" }, "/doubt/d1");
  expect(get).toHaveBeenCalledWith("/notifications/n1");
});
