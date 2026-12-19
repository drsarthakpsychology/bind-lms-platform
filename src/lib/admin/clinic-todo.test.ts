import { describe, expect, it } from "vitest";

import { clinicTodo, mergeTodo } from "./clinic-todo";
import type { AdminTodoItem } from "./overview";

const C1 = "11111111-1111-4111-8111-111111111111";
const C2 = "22222222-2222-4222-8222-222222222222";
const cohort = (o: Partial<Parameters<typeof clinicTodo>[0][number]> = {}) => ({ id: C1, name: "Cohort 1", pendingLeave: 0, notStarted: 0, logsDue: 0, notChosen: 0, ...o });

describe("clinic lines on the admin Home", () => {
  it("nothing to do means no lines", () => {
    expect(clinicTodo([cohort()], 0)).toEqual({ first: [], rest: [] });
    expect(clinicTodo([], 0)).toEqual({ first: [], rest: [] });
  });

  it("every line opens a list already narrowed to what it counts", () => {
    const { first, rest } = clinicTodo([cohort({ pendingLeave: 3, notStarted: 1, logsDue: 7, notChosen: 12 })], 4);
    expect(first.map((a) => [a.label, a.count, a.href])).toEqual([["Start today's session", 1, `/admin/clinic?cohort=${C1}`]]);
    expect(rest.map((a) => [a.label, a.count, a.href])).toEqual([
      ["Decide leave requests", 3, `/admin/clinic/leave?cohort=${C1}`],
      ["Answer doubts", 4, "/admin/doubts?view=open"],
      ["Case counts due", 7, `/admin/clinic/trackers?cohort=${C1}&show=logs`],
      ["OPD days not chosen", 12, `/admin/clinic/schedule?cohort=${C1}`],
    ]);
  });

  it("with two cohorts each line says which, so no two lines read the same", () => {
    const { first, rest } = clinicTodo([cohort({ pendingLeave: 1, notStarted: 2 }), cohort({ id: C2, name: "Cohort 2", pendingLeave: 2 })], 0);
    expect(first[0]!.label).toBe("Start today's sessions, Cohort 1");
    const labels = rest.map((a) => a.label);
    expect(labels).toEqual(["Decide leave requests, Cohort 1", "Decide leave requests, Cohort 2"]);
    expect(new Set(labels).size).toBe(labels.length);
  });

  it("no dashes in any line", () => {
    const { first, rest } = clinicTodo([cohort({ pendingLeave: 3, notStarted: 1, logsDue: 7, notChosen: 12 })], 4);
    for (const a of [...first, ...rest]) expect(`${a.label} ${a.detail}`).not.toMatch(/[\u2013\u2014]/);
  });

  it("a session to start goes first; concerns and logins stay ahead of the rest", () => {
    const base = [
      { label: "Student concerns", count: 1, detail: "", href: "/admin/inbox", urgent: true, icon: "shieldAlert" },
      { label: "Fix logins", count: 2, detail: "", href: "/admin/students/logins", urgent: true, icon: "keyRound" },
      { label: "Reply to emails", count: 5, detail: "", href: "/admin/emails?folder=inbox", urgent: true, icon: "mail" },
    ] as AdminTodoItem[];
    const out = mergeTodo(base, clinicTodo([cohort({ pendingLeave: 3, notStarted: 1, logsDue: 2 })], 0));
    expect(out.map((a) => a.label)).toEqual(["Start today's session", "Student concerns", "Fix logins", "Decide leave requests", "Case counts due", "Reply to emails"]);
  });
});
