/**
 * A filter changes: the rows of the old choice never show under the new one. Typing keeps the rows,
 * a choice opened before shows its saved rows at once, and the filter itself stays on the screen.
 */
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, renderHook, screen, waitFor } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import { choiceWithout, keepWhileTyping, useLastAnswer } from "@/api/choice";
import { useCertificates, useForm, usePeople, useStudents } from "@/admin/api";
import { AdminFormScreen } from "@/admin/screens/forms";
import { AdminLabScreen, useAdminLab } from "@/admin/screens/lab";
import { boardChoice, boardPath } from "@/admin/screens/leaderboard";
import { AdminPeopleScreen } from "@/admin/screens/people";
import { api, session } from "@/auth";
import { cohortStore, useAdminClinicToday, useBatchShown, useClinicWeek, useSessionList, useSessionMonth } from "@/clinic/api";
import { AdminOpdBoardScreen } from "@/clinic/admin/board";
import { AdminOnlineScreen } from "@/clinic/admin/online";
import { AdminOpdPapersScreen } from "@/clinic/admin/papers";
import { AdminClinicScreen } from "@/clinic/admin/today";
import { useOnlineAssign } from "@/clinic/online";
import { useAdminPapers, useBoard } from "@/clinic/plan-api";
import { useAdminTeamUpdates } from "@/clinic/team-page";
import { useLoadGate } from "@/motion";
import { pickFilter, render } from "./utils";

jest.setTimeout(30_000);
const params = useLocalSearchParams as jest.Mock;
const wf = (fn: () => void) => waitFor(fn, { timeout: 8000 });

describe("the shared rule", () => {
  const key = (f: object) => ["admin", "list", JSON.stringify(f)];
  const keep = (now: object, before: object) => keepWhileTyping(key(now), choiceWithout("q"))("rows", { queryKey: key(before) });
  it("keeps the rows while only the words change, and drops them when a choice does", () => {
    expect(keep({ q: "an", kind: "x" }, { q: "a", kind: "x" })).toBe("rows");
    expect(keep({ q: "a", kind: "x" }, { kind: "x" })).toBe("rows");
    expect(keep({ q: "a", kind: "y" }, { q: "a", kind: "x" })).toBeUndefined();
    expect(keepWhileTyping(key({}), choiceWithout("q"))(undefined, undefined)).toBeUndefined();
  });
  it("the leaderboard: a name or a page is not a choice; the board, batch and order are", () => {
    const f = { q: "", cohort: "c1", sort: "rank" as const, page: 1 };
    const at = (x: object, b = "league") => boardChoice(boardPath(`/leaderboards/${b}`, { ...f, ...x }));
    expect(at({ q: "asha", page: 3 })).toBe(at({}));
    for (const other of [at({ cohort: "c2" }), at({ sort: "name" }), at({}, "overall")]) expect(other).not.toBe(at({}));
  });
  it("the last answer stays for the filter's own names", async () => {
    const h = await renderHook(({ d }: { d: string | undefined }) => useLastAnswer(d), { initialProps: { d: undefined as string | undefined } });
    expect(h.result.current).toBeUndefined();
    await h.rerender({ d: "a" });
    await h.rerender({ d: undefined });
    expect(h.result.current).toBe("a");
    await h.rerender({ d: "b" });
    expect(h.result.current).toBe("b");
  });
  it("content that gives way to loading holds its place; a first load does not", async () => {
    const h = await renderHook(({ ready }: { ready: boolean }) => useLoadGate(ready), { initialProps: { ready: false } });
    expect(h.result.current).toMatchObject({ phase: "wait", again: false });
    await h.rerender({ ready: true });
    await h.rerender({ ready: false });
    expect(h.result.current).toMatchObject({ phase: "wait", again: true });
  });
});

describe("every list", () => {
  /** Each hook with its first choice, another choice, and (where it has a search) other words for the first. */
  const lists: [string, (x: string, words: string) => { data: unknown; isPlaceholderData: boolean }, boolean][] = [
    ["students", (x, search) => useStudents({ cohort: x, search }), true],
    ["people", (x, q) => usePeople(x as never, q), true],
    ["certificates", (x, q) => useCertificates({ status: x, q }), true],
    ["a form", (x) => useForm("f1", x as never), false],
    ["Lab work", (x, q) => useAdminLab(x, "", q), true],
    ["team updates", (x, q) => useAdminTeamUpdates(x, q), true],
    ["sessions", (x, q) => useSessionList({ kind: x, q }), true],
    ["my week", (x) => useClinicWeek(x), false],
    ["the month", (x) => useSessionMonth(x, x), false],
    ["the clinic day", (x) => useAdminClinicToday(x), false],
    ["papers", (x) => useAdminPapers({ state: x as never }), false],
    ["mark online", (x) => useOnlineAssign(x, x), false],
  ];
  const wrap = () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: 60_000, gcTime: Infinity } } });
    return function Wrap({ children }: { children: React.ReactNode }) {
      return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
    };
  };
  let hold = false;
  beforeEach(() => {
    hold = false;
    jest.spyOn(api, "get").mockImplementation((() => (hold ? new Promise(() => undefined) : Promise.resolve({}))) as never);
  });
  afterEach(() => {
    jest.restoreAllMocks();
    cohortStore.set({ id: null });
  });

  it.each(lists)("%s: no old rows under a new choice, saved rows at once, typing keeps them", async (_name, use, words) => {
    const A = "2026-12-01";
    const B = "2026-12-08";
    const h = await renderHook(({ x, q }: { x: string; q: string }) => use(x, q), { wrapper: wrap(), initialProps: { x: A, q: "" } });
    await wf(() => expect(h.result.current.data).toBeDefined());
    hold = true;
    await h.rerender({ x: B, q: "" });
    expect(h.result.current.data).toBeUndefined();
    // Back on the first choice: its own rows, at once.
    await h.rerender({ x: A, q: "" });
    expect(h.result.current.data).toBeDefined();
    expect(h.result.current.isPlaceholderData).toBe(false);
    if (!words) return;
    await h.rerender({ x: A, q: "an" });
    expect(h.result.current.data).toBeDefined();
    expect(h.result.current.isPlaceholderData).toBe(true);
  });

  it("another batch: the clinic's lists start clean, and the filter marks the new batch at once", async () => {
    cohortStore.set({ id: "c1" });
    const h = await renderHook(() => [useBoard(), useAdminPapers({ state: "waiting" }), useSessionList({}), useOnlineAssign("", "")], { wrapper: wrap() });
    await wf(() => expect(h.result.current.every((q) => q.data !== undefined)).toBe(true));
    hold = true;
    await act(async () => cohortStore.set({ id: "c2" }));
    expect(h.result.current.map((q) => q.data)).toEqual([undefined, undefined, undefined, undefined]);
  });

  it("the batch marked while loading: the one just picked; the answer's own when only dates changed", async () => {
    cohortStore.set({ id: "gone" });
    const h = await renderHook(({ now }: { now: { cohortId: string } | undefined }) => useBatchShown(now), { initialProps: { now: { cohortId: "c1" } as { cohortId: string } | undefined } });
    await h.rerender({ now: undefined });
    expect(h.result.current).toBe("c1");
    await act(async () => cohortStore.set({ id: "c2" }));
    expect(h.result.current).toBe("c2");
  });
});

describe("on the screens", () => {
  /** From now on nothing the server is asked comes back, so what shows is what shows while loading. */
  const freeze = () => jest.spyOn(api, "get").mockImplementation((() => new Promise(() => undefined)) as never);
  beforeAll(async () => {
    await session.boot();
    if (session.store.get().phase !== "visitor") await session.signOut();
    await session.signIn("admin@example.com", "pw");
    await session.choosePin("2580");
  });
  beforeEach(() => params.mockReturnValue({}));
  afterEach(async () => {
    jest.restoreAllMocks();
    await act(async () => cohortStore.set({ id: null }));
  });

  it("People: the filter says the new view, the old rows and the empty line are not there", async () => {
    await render(<AdminPeopleScreen />);
    await wf(() => expect(screen.queryAllByTestId(/^person-/).length).toBeGreaterThan(0));
    freeze();
    await pickFilter("people-filter", "people-view-joined");
    expect(screen.queryAllByTestId(/^person-/)).toHaveLength(0);
    expect(screen.queryByText("Nobody here")).toBeNull();
    expect(screen.getByTestId("people-filter-line")).toBeTruthy();
    expect(screen.getByTestId("people-search")).toBeTruthy();
  });

  it("A form: no old answers, no wrong count on the email button, which waits", async () => {
    params.mockReturnValue({ id: "f1" });
    await render(<AdminFormScreen />);
    await screen.findByTestId("resp-fr1", {}, { timeout: 8000 });
    freeze();
    await pickFilter("form-filter", "form-show-no");
    expect(screen.queryAllByTestId(/^resp-/)).toHaveLength(0);
    expect(screen.queryByText("Nobody has answered yet.")).toBeNull();
    expect(screen.getByTestId("form-email-all").props.accessibilityState).toMatchObject({ disabled: true });
    expect(screen.queryByText(/Email these \d/)).toBeNull();
    expect(screen.getByTestId("form-filter-line")).toBeTruthy();
  });

  it("Lab work: no old rows, the filter stays", async () => {
    await render(<AdminLabScreen />);
    await wf(() => expect(screen.queryAllByTestId(/^lab-row-/).length).toBeGreaterThan(0));
    freeze();
    await fireEvent.press(screen.getByTestId("lab-work-filter"));
    await fireEvent.press(await screen.findByText("No batch"));
    await fireEvent.press(screen.getByTestId("lab-work-filter-apply"));
    expect(screen.queryAllByTestId(/^lab-row-/)).toHaveLength(0);
    expect(screen.queryByText(/No one has done this one/)).toBeNull();
    expect(screen.getByTestId("lab-search")).toBeTruthy();
  });

  it("Papers of offline cases: no empty line before the new filter has loaded", async () => {
    params.mockReturnValue({ show: "waiting" });
    await render(<AdminOpdPapersScreen />);
    await screen.findByTestId("papers-find", {}, { timeout: 8000 });
    freeze();
    await pickFilter("papers-find", "papers-filter-missing");
    expect(screen.queryByText("No papers are missing.")).toBeNull();
    expect(screen.queryAllByTestId(/^papers-row-/)).toHaveLength(0);
    expect(screen.getByTestId("papers-search")).toBeTruthy();
  });

  it("Clinic: another batch is marked at once, its sessions wait", async () => {
    await render(<AdminClinicScreen />);
    const other = await screen.findByTestId("clinic-cohort-c1", {}, { timeout: 8000 });
    expect(screen.getByTestId("clinic-quick")).toBeTruthy();
    freeze();
    await fireEvent.press(other);
    expect(screen.getByTestId("clinic-cohort-c1").props.accessibilityState).toMatchObject({ selected: true });
    expect(screen.queryAllByTestId(/^a-s-/)).toHaveLength(0);
    expect(screen.queryByText("No sessions today")).toBeNull();
  });

  it("OPD board: another batch keeps the finder without counts, and shows no students", async () => {
    await render(<AdminOpdBoardScreen />);
    await wf(() => expect(screen.queryAllByTestId(/^board-row-/).length).toBeGreaterThan(0));
    freeze();
    await act(async () => cohortStore.set({ id: "another" }));
    expect(screen.queryAllByTestId(/^board-row-/)).toHaveLength(0);
    expect(screen.getByTestId("board-find-search")).toBeTruthy();
    expect(screen.getByTestId("board-find-count").props.children).toBe("");
  });

  it("Mark online: new dates keep the picked students; the classes wait with no count and no empty line", async () => {
    await render(<AdminOnlineScreen />);
    await wf(() => expect(screen.queryAllByTestId(/^os-/).length).toBeGreaterThan(0));
    await fireEvent.press(screen.getByTestId("online-students-all"));
    await fireEvent.press(screen.getByTestId("online-next"));
    const picked = screen.getByText(/students? picked$/).props.children;
    freeze();
    await fireEvent.press(screen.getByTestId("online-to"));
    await fireEvent.press(await screen.findByTestId("date-today"));
    expect(screen.queryAllByTestId(/^oc-/)).toHaveLength(0);
    expect(screen.queryByTestId("online-classes-all")).toBeNull();
    expect(screen.queryByText(/No in-person classes in those dates/)).toBeNull();
    expect(screen.getByText(/students? picked$/).props.children).toEqual(picked);
  });
});
