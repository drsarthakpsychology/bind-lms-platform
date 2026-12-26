/**
 * People and files of a course on the phone: the rules (who shows on each
 * tab, what picking a cohort does, the website's file rules), the file
 * upload (straight to storage with the signed headers, a failed one taken off
 * the list), and the screens from Manage: enrol many into a cohort, move a
 * student between cohorts with Undo, remove from the course with Undo, a new
 * cohort, add a file, remove one with Undo, and an older server hiding both.
 */
import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";
import { File } from "expo-file-system";

import { ApiFailure } from "@/api/errors";
import type { CourseMaterialBody } from "@/api/contract";
import type { UploadIo } from "@/admin/lecture-upload";
import { fileProblem, linkProblem, replaceMaterial, uploadMaterial } from "@/admin/material-upload";
import { opsMock } from "@/admin/mock-ops";
import { courseMaterialsFrom, coursePeopleFrom } from "@/admin/safe";
import { REMOVE_AFTER_MS, materialMeta, stepItem } from "@/admin/screens/course-files";
import { cohortLine, cohortPick, peopleShown } from "@/admin/screens/course-people";
import { AdminLessonsScreen } from "@/admin/screens/lessons";
import { session } from "@/auth";
import { render } from "./utils";

const MB = 1024 * 1024;
const person = (over: Partial<{ id: string; email: string; name: string | null; cohortIds: string[]; enrolled: boolean }> = {}) => ({ id: "p", email: "p@x.org", name: "Pia", cohortIds: [], enrolled: true, ...over });

describe("rules", () => {
  it("tabs and search", () => {
    const list = [person({ id: "a", email: "asha@x.org", name: "Asha" }), person({ id: "b", email: "ben@x.org", name: null, enrolled: false })];
    expect(peopleShown(list, "in", "").map((p) => p.id)).toEqual(["a"]);
    expect(peopleShown(list, "out", "BEN").map((p) => p.id)).toEqual(["b"]);
    expect(peopleShown(list, "in", "zzz")).toEqual([]);
  });
  it("picking a cohort moves from the only one, adds when none or several", () => {
    expect(cohortPick(person({ cohortIds: ["c1"] }), "c2")).toEqual({ action: "move", from: "c1" });
    expect(cohortPick(person({ cohortIds: [] }), "c2")).toEqual({ action: "add" });
    expect(cohortPick(person({ cohortIds: ["c1", "c3"] }), "c2")).toEqual({ action: "add" });
    expect(cohortPick(person({ cohortIds: ["c2"] }), "c2")).toBeNull();
    expect(cohortLine(person({ cohortIds: ["c1"] }), [{ id: "c1", name: "Cohort One", status: "active", members: 1 }])).toBe("p@x.org · Cohort One");
    expect(cohortLine(person(), [])).toBe("p@x.org · No batch");
  });
  it("the website's file rules, links and order", () => {
    const accept = ["pdf", "png"];
    expect(fileProblem({ name: "a.pdf", size: 10 }, accept, 100 * MB)).toBeNull();
    expect(fileProblem({ name: "deck.pptx", size: 10 }, accept, 100 * MB)).toMatch(/Use PDF, PNG/);
    expect(fileProblem({ name: "big.pdf", size: 300 * MB }, accept, 100 * MB)).toBe("big.pdf is 300 MB. The limit is 100 MB.");
    expect(linkProblem("APA", "apa.org")).toMatch(/http/);
    expect(linkProblem("", "https://apa.org")).toMatch(/name/);
    expect(linkProblem("APA", "https://apa.org")).toBeNull();
    expect(stepItem(["a", "b", "c"], "c", "up")).toEqual(["a", "c", "b"]);
    expect(stepItem(["a", "b"], "a", "up")).toEqual(["a", "b"]);
    expect(materialMeta({ id: "m", title: "x", kind: "document", format: "pdf", sizeBytes: 2.4 * MB, url: null, status: "ready" })).toBe("PDF · 2.4 MB");
    expect(materialMeta({ id: "m", title: "x", kind: "image", format: "png", sizeBytes: null, url: null, status: "failed" })).toMatch(/did not arrive/);
  });
  it("reads an odd answer without breaking", () => {
    expect(coursePeopleFrom({ people: [{ id: "a", cohortIds: ["c"] }, { email: "no id" }], cohorts: null })).toEqual({ cohortsReady: true, cohorts: [], people: [{ id: "a", email: "", name: null, cohortIds: ["c"], enrolled: true }] });
    const m = courseMaterialsFrom({ items: [{ id: "m", kind: "weird", status: "odd" }], accept: ["PDF"] });
    expect(m).toEqual({ accept: ["pdf"], maxBytes: 100 * MB, items: [{ id: "m", title: "File", kind: "document", format: null, sizeBytes: null, url: null, status: "ready" }] });
  });
});

describe("file upload", () => {
  const file = { uri: "file:///a.pdf", name: "a.pdf", size: 4 * MB };
  const io = (status = 200): UploadIo & { seen: { url: string; headers?: Record<string, string> }[] } => {
    const seen: { url: string; headers?: Record<string, string> }[] = [];
    return {
      seen,
      put: async (url, _uri, onBytes, _box, headers) => {
        seen.push({ url, headers });
        onBytes(4 * MB);
        return status;
      },
      cut: async () => "",
      drop: () => undefined,
    };
  };
  const server = (calls: CourseMaterialBody[]) =>
    jest.fn(async (b: CourseMaterialBody) => {
      calls.push(b);
      if (b.step === "prepare" || b.step === "replace") return { materialId: "m1", url: "https://db/sign", headers: { "content-type": "application/pdf", apikey: "k" }, previous: b.step === "replace" ? "c/old.pdf" : undefined };
      return { done: true };
    });

  it("sends the file straight to storage with the signed headers, then confirms", async () => {
    const calls: CourseMaterialBody[] = [];
    const x = io();
    const shares: number[] = [];
    expect(await uploadMaterial(server(calls), file, (s) => shares.push(s), undefined, x)).toBe("m1");
    expect(x.seen).toEqual([{ url: "https://db/sign", headers: { "content-type": "application/pdf", apikey: "k" } }]);
    expect(calls.map((c) => c.step)).toEqual(["prepare", "confirm"]);
    expect(shares[shares.length - 1]).toBe(1);
  });
  it("a refused file is taken off the list again", async () => {
    const calls: CourseMaterialBody[] = [];
    await expect(uploadMaterial(server(calls), file, () => undefined, undefined, io(403))).rejects.toBeInstanceOf(ApiFailure);
    expect(calls.map((c) => c.step)).toEqual(["prepare", "remove"]);
  });
  it("a failed replace goes back to the old file; a good one removes it", async () => {
    const calls: CourseMaterialBody[] = [];
    await expect(replaceMaterial(server(calls), "m1", file, () => undefined, undefined, io(500))).rejects.toBeInstanceOf(ApiFailure);
    expect(calls[calls.length - 1]).toEqual({ step: "replaceFailed", materialId: "m1", previous: "c/old.pdf" });
    await replaceMaterial(server(calls), "m1", file, () => undefined, undefined, io());
    expect(calls[calls.length - 1]).toEqual({ step: "replaceDone", materialId: "m1", previous: "c/old.pdf" });
  });
});

describe("people and files screens (Super Admin)", () => {
  beforeAll(async () => {
    if (session.store.get().phase !== "visitor" && session.store.get().phase !== "loading") await session.signOut();
    await session.signIn("admin@example.com", "pw");
    await session.choosePin("2580");
  });
  beforeEach(() => opsMock.reset());

  const openPeople = async () => {
    await render(<AdminLessonsScreen />);
    await fireEvent.press(await screen.findByTestId("course-manage-course1"));
    await fireEvent.press(await screen.findByTestId("course-people"));
    expect(await screen.findByTestId("people-sheet")).toBeTruthy();
  };
  const openFiles = async () => {
    await render(<AdminLessonsScreen />);
    await fireEvent.press(await screen.findByTestId("course-manage-course1"));
    await fireEvent.press(await screen.findByTestId("course-files"));
    expect(await screen.findByTestId("files-sheet")).toBeTruthy();
  };

  it("enrols two students straight into a cohort, with Undo", async () => {
    await openPeople();
    await fireEvent.press(await screen.findByTestId("people-tab-out"));
    await fireEvent.press(await screen.findByTestId("people-pick-st3"));
    await fireEvent.press(screen.getByTestId("people-pick-st4"));
    // An ended cohort is never offered.
    expect(screen.queryByTestId("people-add-cohort-co1")).toBeNull();
    await fireEvent.press(screen.getByTestId("people-add-cohort-co3"));
    await fireEvent.press(screen.getByTestId("people-add-go"));
    await waitFor(() => expect(opsMock.state().people.filter((p) => p.cohortIds.includes("co3")).map((p) => p.id)).toEqual(["st3", "st4"]));
    await fireEvent.press(await screen.findByTestId("people-undo-go"));
    await waitFor(() => expect(opsMock.state().people.find((p) => p.id === "st3")!.enrolled).toBe(false));
  });

  it("moves a student to another cohort, and Undo moves them back", async () => {
    await openPeople();
    await fireEvent.press(await screen.findByTestId("people-st1"));
    await fireEvent.press(await screen.findByTestId("person-cohort-co3"));
    await waitFor(() => expect(opsMock.state().people[0]!.cohortIds).toEqual(["co3"]));
    await fireEvent.press(await screen.findByTestId("people-undo-go"));
    await waitFor(() => expect(opsMock.state().people[0]!.cohortIds).toEqual(["co2"]));
  });

  it("removes a student from the course without asking, and Undo puts them back in their cohort", async () => {
    await openPeople();
    await fireEvent.press(await screen.findByTestId("people-st1"));
    await fireEvent.press(await screen.findByTestId("person-more"));
    await fireEvent.press(await screen.findByTestId("person-unenroll"));
    await waitFor(() => expect(opsMock.state().people[0]).toMatchObject({ enrolled: false, cohortIds: [] }));
    await fireEvent.press(await screen.findByTestId("people-undo-go"));
    await waitFor(() => expect(opsMock.state().people[0]).toMatchObject({ enrolled: true, cohortIds: ["co2"] }));
    expect(opsMock.state().firstDays["st1:co2"]).toBe("2026-12-05");
  });

  it("Take out then Undo keeps the first day", async () => {
    await openPeople();
    await fireEvent.press(await screen.findByTestId("people-st1"));
    await fireEvent.press(await screen.findByTestId("person-leave-co2"));
    await waitFor(() => expect(opsMock.state().people[0]!.cohortIds).toEqual([]));
    expect(opsMock.state().firstDays["st1:co2"]).toBeUndefined();
    await fireEvent.press(await screen.findByTestId("people-undo-go"));
    await waitFor(() => expect(opsMock.state().people[0]!.cohortIds).toEqual(["co2"]));
    expect(opsMock.state().firstDays["st1:co2"]).toBe("2026-12-05");
  });

  it("makes a new cohort for the course", async () => {
    await openPeople();
    await fireEvent.press(await screen.findByTestId("people-cohort-new"));
    await fireEvent.changeText(screen.getByTestId("people-cohort-name"), "Cohort Four");
    await fireEvent.press(screen.getByTestId("people-cohort-save"));
    await waitFor(() => expect(opsMock.state().courseCohorts.some((c) => c.name === "Cohort Four" && c.status === "upcoming")).toBe(true));
  });

  it("adds a PDF from the phone, straight to storage", async () => {
    (File.pickFileAsync as unknown as jest.Mock).mockResolvedValueOnce({ canceled: false, result: { uri: "file:///notes.pdf", name: "Week 2 notes.pdf", size: 3 * MB } });
    await openFiles();
    await fireEvent.press(await screen.findByTestId("files-add-pick"));
    await waitFor(() => expect(opsMock.state().materials.some((m) => m.title === "Week 2 notes" && m.status === "ready")).toBe(true));
    expect(opsMock.state().materialSteps).toEqual(["prepare", "confirm"]);
  });

  it("refuses a file the website does not take, before sending anything", async () => {
    (File.pickFileAsync as unknown as jest.Mock).mockResolvedValueOnce({ canceled: false, result: { uri: "file:///deck.pptx", name: "deck.pptx", size: MB } });
    await openFiles();
    await fireEvent.press(await screen.findByTestId("files-add-pick"));
    expect(await screen.findByTestId("files-add-error")).toBeTruthy();
    expect(opsMock.state().materialSteps).toEqual([]);
  });

  it("removes a file after the Undo time, and Undo stops it", async () => {
    jest.useFakeTimers();
    try {
      await openFiles();
      await fireEvent.press(await screen.findByTestId("files-m1"));
      await fireEvent.press(await screen.findByTestId("files-item-more"));
      await fireEvent.press(await screen.findByTestId("files-item-remove"));
      expect(screen.queryByTestId("files-m1")).toBeNull();
      await fireEvent.press(await screen.findByTestId("files-undo-go"));
      await act(async () => {
        jest.advanceTimersByTime(REMOVE_AFTER_MS + 100);
      });
      expect(opsMock.state().materials.some((m) => m.id === "m1")).toBe(true);
      expect(await screen.findByTestId("files-m1")).toBeTruthy();
      // Without Undo it goes once the time is up.
      await fireEvent.press(screen.getByTestId("files-m2"));
      await fireEvent.press(await screen.findByTestId("files-item-more"));
      await fireEvent.press(await screen.findByTestId("files-item-remove"));
      await act(async () => {
        jest.advanceTimersByTime(REMOVE_AFTER_MS + 100);
      });
      await waitFor(() => expect(opsMock.state().materials.some((m) => m.id === "m2")).toBe(false));
    } finally {
      jest.useRealTimers();
    }
  });

  it("renames a link with Undo", async () => {
    await openFiles();
    await fireEvent.press(await screen.findByTestId("files-m2"));
    await fireEvent.changeText(await screen.findByTestId("files-item-title"), "APA style");
    await fireEvent.press(screen.getByTestId("files-item-rename"));
    await waitFor(() => expect(opsMock.state().materials[1]!.title).toBe("APA style"));
    await fireEvent.press(await screen.findByTestId("files-undo-go"));
    await waitFor(() => expect(opsMock.state().materials[1]!.title).toBe("APA guide"));
  });

  it("an older server: People and Files are not shown", async () => {
    opsMock.withoutPeopleAndFiles(true);
    await render(<AdminLessonsScreen />);
    await fireEvent.press(await screen.findByTestId("course-manage-course1"));
    expect(await screen.findByTestId("course-sheet")).toBeTruthy();
    await act(async () => {
      await new Promise((r) => setTimeout(r, 100));
    });
    expect(screen.queryByTestId("course-people")).toBeNull();
    expect(screen.queryByTestId("course-files")).toBeNull();
  });
});
