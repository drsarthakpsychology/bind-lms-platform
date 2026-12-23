/**
 * The course builder on the phone: the lecture upload (parts, resume, cancel,
 * full quality picker settings), the order rules, and the screen (new course,
 * open or draft with Undo, order, add a lecture with its video, task switch).
 */
import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import * as ImagePicker from "expo-image-picker";

import { ApiFailure } from "@/api/errors";
import type { LectureUploadBody } from "@/admin/contract";
import { cancelUpload, newUploadJob, pickLectureVideo, toVideo, uploadLecture, wasCancelled, type UploadIo } from "@/admin/lecture-upload";
import { orderChanges, stepLecture } from "@/admin/lecture-order";
import { opsMock } from "@/admin/mock-ops";
import { courseTitleProblem, lessonsFrom, weekFrom } from "@/admin/ops";
import { router, useLocalSearchParams } from "expo-router";
import { resetPushOnce } from "@/api/prefetch";
import { AdminAddLectureScreen, AdminLessonsScreen } from "@/admin/screens/lessons";

beforeEach(() => (router.push as jest.Mock).mockClear());
afterEach(() => (useLocalSearchParams as jest.Mock).mockReturnValue({}));
beforeEach(() => resetPushOnce());

/** Add a lecture is its own page now (a pop-up over the video picker flickered on Android). */
async function openAddLecture() {
  await render(<AdminLessonsScreen />);
  await fireEvent.press(await screen.findByTestId("lecture-add-course1"));
  expect(router.push).toHaveBeenCalledWith("/admin/lecture-add?course=course1");
  (useLocalSearchParams as jest.Mock).mockReturnValue({ course: "course1" });
  await screen.unmount();
  await render(<AdminAddLectureScreen />);
  expect(await screen.findByTestId("lecture-add-page")).toBeTruthy();
}
import { setTestMode } from "@/admin/test-mode";
import { session } from "@/auth";
import { render } from "./utils";

const MB = 1024 * 1024;
const video = (size: number) => ({ uri: "file:///lecture.mp4", name: "lecture.mp4", size, type: "video/mp4", durationMs: null });

function fakeServer(parts: number, opts: { stored?: number[] } = {}) {
  const calls: LectureUploadBody[] = [];
  const server = jest.fn(async (b: LectureUploadBody) => {
    calls.push(b);
    if (b.step === "start") return parts ? { mode: "parts", key: "k", uploadId: "u", partSize: 16 * MB, partCount: parts } : { mode: "single", url: "https://r2/one", key: "k1" };
    if (b.step === "sign") return { urls: Object.fromEntries(b.parts.map((n) => [String(n), `https://r2/${n}`])) };
    if (b.step === "list") return { parts: opts.stored ?? [] };
    return { finished: true };
  });
  return { server, calls };
}

function fakeIo(failAt?: number) {
  const sent: string[] = [];
  let failed = false;
  const io: UploadIo = {
    put: async (url, _uri, onBytes) => {
      if (failAt && url.endsWith(`/${failAt}`) && !failed) {
        failed = true;
        throw new Error("connection lost");
      }
      onBytes(1);
      sent.push(url);
      return 200;
    },
    cut: async (_uri, offset, length, n) => `file:///cache/part-${n}-${offset}-${length}`,
    drop: () => undefined,
  };
  return { io, sent };
}

describe("lecture upload", () => {
  it("a small file goes in one request", async () => {
    const { server } = fakeServer(0);
    const { io, sent } = fakeIo();
    const shares: number[] = [];
    expect(await uploadLecture(server, io, newUploadJob(video(5 * MB)), (s) => shares.push(s))).toBe("k1");
    expect(sent).toEqual(["https://r2/one"]);
    expect(shares[shares.length - 1]).toBe(1);
  });

  it("a big file goes in parts, and Try again carries on from the stored parts", async () => {
    const { server, calls } = fakeServer(3, { stored: [1] });
    const { io, sent } = fakeIo(2);
    const job = newUploadJob(video(40 * MB));
    const shares: number[] = [];
    await expect(uploadLecture(server, io, job, (s) => shares.push(s))).rejects.toBeInstanceOf(ApiFailure);
    expect(sent).toEqual(["https://r2/1"]);
    // Try again: storage says part 1 is in; only 2 and 3 are sent, then the parts are joined.
    expect(await uploadLecture(server, io, job, (s) => shares.push(s))).toBe("k");
    expect(sent).toEqual(["https://r2/1", "https://r2/2", "https://r2/3"]);
    expect(calls.filter((c) => c.step === "start")).toHaveLength(1);
    expect(calls.some((c) => c.step === "list")).toBe(true);
    expect(calls[calls.length - 1]).toEqual({ step: "finish", key: "k", uploadId: "u", partCount: 3 });
    // The bar never goes backwards.
    for (let i = 1; i < shares.length; i++) expect(shares[i]!).toBeGreaterThanOrEqual(shares[i - 1]!);
  });

  it("Cancel stops it and tells storage to drop the parts", async () => {
    const { server, calls } = fakeServer(3);
    const job = newUploadJob(video(40 * MB));
    const io: UploadIo = {
      ...fakeIo().io,
      put: async () => {
        await cancelUpload(server, job);
        return 200;
      },
    };
    const e = await uploadLecture(server, io, job, () => undefined).catch((x: unknown) => x);
    expect(wasCancelled(e)).toBe(true);
    expect(calls.some((c) => c.step === "cancel")).toBe(true);
  });

  it("a Cancel that lands while the start is on its way drops the upload it opened", async () => {
    const { server, calls } = fakeServer(3);
    const job = newUploadJob(video(40 * MB));
    const slow = jest.fn(async (b: LectureUploadBody) => {
      if (b.step === "start") job.box.cancelled = true;
      return server(b);
    });
    const e = await uploadLecture(slow, fakeIo().io, job, () => undefined).catch((x: unknown) => x);
    expect(wasCancelled(e)).toBe(true);
    expect(calls.map((c) => c.step)).toEqual(["start", "cancel"]);
  });

  it("the picker keeps the original file: no editing, no squeezing", async () => {
    const pick = ImagePicker.launchImageLibraryAsync as jest.Mock;
    pick.mockResolvedValueOnce({ canceled: false, assets: [{ uri: "file:///v.mov", fileName: "Week 1.mov", fileSize: 900 * MB, mimeType: "video/quicktime", duration: 3_600_000 }] });
    expect(await pickLectureVideo()).toMatchObject({ name: "Week 1.mov", size: 900 * MB, type: "video/quicktime" });
    expect(pick.mock.calls[pick.mock.calls.length - 1]![0]).toMatchObject({ mediaTypes: ["videos"], allowsEditing: false, quality: 1, videoExportPreset: 0, preferredAssetRepresentationMode: "current" });
    expect(toVideo({ uri: "file:///x" }, () => null)).toEqual({ error: expect.stringMatching(/could not be read/) });
  });
});

describe("builder rules", () => {
  it("order steps cross weeks and save only what moved", () => {
    const before = [
      { id: "a", week: 1, order: 1 },
      { id: "b", week: 1, order: 2 },
      { id: "c", week: 2, order: 3 },
    ];
    const after = stepLecture(before, "c", "up");
    expect(after.find((s) => s.id === "c")).toEqual({ id: "c", week: 1, order: 3 });
    expect(orderChanges(before, after)).toEqual([{ id: "c", week: 1, order: 3 }]);
  });
  it("names, weeks and the older server's answer", () => {
    expect(courseTitleProblem(" ")).toMatch(/name/);
    expect(weekFrom("0")).toBeNull();
    expect(weekFrom("3")).toBe(3);
    const l = lessonsFrom({ courses: [{ id: "c", lessons: [{ id: "l", hasVideo: true, video: "odd", task: { live: true }, order: 2, description: "x" }] }] }).courses[0]!.lessons[0]!;
    expect(l).toMatchObject({ video: "ready", task: { live: true }, order: 2, description: "x" });
  });
});

describe("course builder screen (Super Admin)", () => {
  beforeAll(async () => {
    if (session.store.get().phase !== "visitor" && session.store.get().phase !== "loading") await session.signOut();
    await session.signIn("admin@example.com", "pw");
    await session.choosePin("2580");
  });
  beforeEach(() => opsMock.reset());

  it("makes a course, then adds its first lecture with a video", async () => {
    await render(<AdminLessonsScreen />);
    await fireEvent.press(await screen.findByTestId("lessons-more"));
    await fireEvent.press(await screen.findByTestId("course-new"));
    await fireEvent.changeText(await screen.findByTestId("course-new-title"), "Child psychology");
    await fireEvent.press(screen.getByTestId("course-new-save"));
    await waitFor(() => expect(opsMock.state().lessons.some((c) => c.title === "Child psychology" && !c.published)).toBe(true));
    // Next it opens the Add a lecture page for the new course (after the sheet has slid away).
    const madeId = opsMock.state().lessons.find((c) => c.title === "Child psychology")!.id;
    await waitFor(() => expect(router.push).toHaveBeenCalledWith(`/admin/lecture-add?course=${madeId}`));
    (useLocalSearchParams as jest.Mock).mockReturnValue({ course: madeId });
    await screen.unmount();
    await render(<AdminAddLectureScreen />);
    expect(await screen.findByTestId("lecture-add-page")).toBeTruthy();
    const pick = ImagePicker.launchImageLibraryAsync as jest.Mock;
    pick.mockResolvedValueOnce({ canceled: false, assets: [{ uri: "file:///v.mp4", fileName: "Intro.mp4", fileSize: 10 * MB, mimeType: "video/mp4" }] });
    await fireEvent.press(await screen.findByTestId("lecture-upload-pick"));
    expect(await screen.findByTestId("lecture-upload-done")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("lecture-add-save"));
    await waitFor(() => expect(opsMock.state().lessons.find((c) => c.title === "Child psychology")!.lessons[0]).toMatchObject({ title: "Intro", status: "hidden", video: "getting-ready" }));
  });

  it("a course with running cohorts asks who the recording is for (the video can be picked straight away), and keeps the typed title", async () => {
    await openAddLecture();
    expect(await screen.findByTestId("lecture-add-cohort")).toBeTruthy();
    expect(screen.getByText("All cohorts")).toBeTruthy();
    // The video can be picked straight away: the first step never waits on the cohort list.
    expect(screen.getByTestId("lecture-upload-pick")).toBeTruthy();
    await fireEvent.changeText(screen.getByTestId("lecture-add-title"), "Lecture 5: Psychosis");
    await fireEvent.press(screen.getByTestId("lecture-add-cohort-co3"));
    const pick = ImagePicker.launchImageLibraryAsync as jest.Mock;
    pick.mockResolvedValueOnce({ canceled: false, assets: [{ uri: "file:///v.mp4", fileName: "raw.mp4", fileSize: 10 * MB, mimeType: "video/mp4" }] });
    await fireEvent.press(await screen.findByTestId("lecture-upload-pick"));
    expect(await screen.findByTestId("lecture-upload-done")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("lecture-add-save"));
    await waitFor(() => expect(opsMock.state().lessons[0]!.lessons.some((l) => l.title === "Lecture 5: Psychosis")).toBe(true));
    expect(opsMock.state().lastShare).toBe("co3");
  });

  it("without a cohort picked, Save says what to do instead of failing", async () => {
    await openAddLecture();
    await fireEvent.changeText(screen.getByTestId("lecture-add-title"), "Lecture 6");
    const pick = ImagePicker.launchImageLibraryAsync as jest.Mock;
    pick.mockResolvedValueOnce({ canceled: false, assets: [{ uri: "file:///v.mp4", fileName: "raw.mp4", fileSize: 10 * MB, mimeType: "video/mp4" }] });
    await fireEvent.press(await screen.findByTestId("lecture-upload-pick"));
    expect(await screen.findByTestId("lecture-upload-done")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("lecture-add-save"));
    expect(await screen.findByText("Pick who this recording is for.")).toBeTruthy();
  });

  it("in test mode it says so before the video is picked, and Turn off test mode opens the upload", async () => {
    await setTestMode(true);
    expect(session.store.get().me?.testMode?.as).toBe("admin");
    await openAddLecture();
    expect(await screen.findByTestId("lecture-add-test-mode")).toBeTruthy();
    await fireEvent.press(await screen.findByTestId("lecture-add-cohort-co3"));
    // Before the fix the picker showed here, and the server refused the upload's first step.
    expect(screen.queryByTestId("lecture-upload-pick")).toBeNull();
    await fireEvent.press(screen.getByTestId("lecture-add-test-mode-off"));
    expect(await screen.findByTestId("lecture-upload-pick")).toBeTruthy();
    expect(screen.queryByTestId("lecture-add-test-mode")).toBeNull();
  });

  it("sets a course to draft with Undo instead of a confirm", async () => {
    await render(<AdminLessonsScreen />);
    await fireEvent.press(await screen.findByTestId("course-manage-course1"));
    await fireEvent.press(screen.getByTestId("course-published"));
    await waitFor(() => expect(opsMock.state().lessons[0]!.published).toBe(false));
    await fireEvent.press(await screen.findByTestId("lessons-undo-go"));
    await waitFor(() => expect(opsMock.state().lessons[0]!.published).toBe(true));
  });

  it("moves a lecture up into the week before", async () => {
    await render(<AdminLessonsScreen />);
    await fireEvent.press(await screen.findByTestId("course-manage-course1"));
    await fireEvent.press(screen.getByTestId("course-order"));
    await fireEvent.press(screen.getByTestId("order-up-l3"));
    await waitFor(() => expect(opsMock.state().lessons[0]!.lessons.find((l) => l.id === "l3")!.week).toBe(1));
  });

  it("shows a lecture's task with a switch", async () => {
    await render(<AdminLessonsScreen />);
    await fireEvent.press(await screen.findByTestId("lesson-l3"));
    await fireEvent.press(screen.getByTestId("lesson-task"));
    await waitFor(() => expect(opsMock.state().lessons[0]!.lessons[2]!.task).toEqual({ live: true }));
  });
});
