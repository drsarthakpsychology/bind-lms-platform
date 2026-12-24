import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import { router } from "expo-router";
import * as React from "react";

import { AdminHomeScreen } from "@/admin/screens/home";
import { api, session } from "@/auth";
import { cohortStore } from "@/clinic/api";
import { render } from "./utils";

/** Admin Today counts every running batch the admin sees, with its name, and opens the right one. */
const wf = (fn: () => void) => waitFor(fn, { timeout: 8000 });
jest.setTimeout(20_000);

const day = (id: string, over: object) => ({ v: 1, cohorts: [{ id: "a", name: "Batch 1" }, { id: "b", name: "Batch 2" }, { id: "z", name: "Old", ended: true }], cohortId: id, today: "2026-12-24", date: "2026-12-24", sessions: [], pendingLeave: 0, logsDue: 0, canWrite: true, ...over });
const one = { id: "s1", cohortIds: ["b"], date: "2026-12-24", start: "11:00", end: "14:00", kind: "class", title: "Class 9", place: "College", compulsory: true, status: "scheduled", counts: { expected: 0, in: 0, out: 0, late: 0, onLeave: 0 } };

beforeAll(async () => {
  await session.boot();
  if (session.store.get().phase !== "visitor" && session.store.get().phase !== "loading") await session.signOut();
  await session.signIn("admin@example.com", "pw");
  await session.choosePin("2580");
});

it("both batches show, OPD to approve first, sessions before what waits", async () => {
  cohortStore.set({ id: null });
  const real = api.get.bind(api);
  const get = jest.spyOn(api, "get").mockImplementation((async (path: string, o?: { params?: { cohort?: string }; cohort?: string }) => {
    if (path === "/clinic/admin/opd/papers") return { v: 1, papers: [] };
    if (path !== "/clinic/admin/overview") return real(path, o as never);
    return JSON.stringify(o ?? {}).includes('"b"')
      ? day("b", { pendingLeave: 2, sessions: [one], needsDay: [{ userId: "u9", name: "Dev", dates: ["2026-12-30"] }] })
      : day("a", { pendingLeave: 1, toMark: [{ sessionId: "o1", date: "2026-12-23", batch: "evening", count: 2, waiting: 2, left: 0, label: "Approve OPD: Wed evening, 2 students" }] });
  }) as never);
  await render(<AdminHomeScreen />);
  await wf(() => expect(screen.getByText("Approve OPD: Wed evening, 2 students")).toBeTruthy());
  await wf(() => expect(screen.getByText("Requests, Batch 2")).toBeTruthy());
  expect(screen.getByText("Requests, Batch 1")).toBeTruthy();
  expect(screen.getByText("Dev needs an OPD day, Batch 2")).toBeTruthy();
  expect(screen.queryByText(/Old/)).toBeNull();
  await wf(() => expect(screen.getAllByText(/Class 9/).length).toBeGreaterThan(0));
  // Top to bottom, as the texts come on the screen.
  const order = screen.getAllByText(/Approve OPD|Class 9|Requests, Batch 1/).map((x) => String(x.props.children));
  const at = (w: RegExp) => order.findIndex((x) => w.test(x));
  expect(at(/Approve OPD/)).toBeLessThan(at(/Class 9/));
  expect(at(/Class 9/)).toBeLessThan(at(/Requests, Batch 1/));
  await fireEvent.press(screen.getByTestId("todo-needs-day-b"));
  expect(cohortStore.get().id).toBe("b");
  expect(router.push).toHaveBeenCalledWith("/admin/clinic/opd-day?student=u9");
  get.mockRestore();
});
