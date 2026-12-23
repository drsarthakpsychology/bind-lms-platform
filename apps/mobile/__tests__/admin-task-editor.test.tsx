/**
 * The lecture task editor and the Default task on the phone: the rules that
 * mirror the website's block (kind picking, quiz options, the check words,
 * India due time), the kept draft, and the screens (set up a quiz with the
 * right answers, Undo instead of a confirm, edits kept after an accidental
 * close, a View Admin sees no editor, an older server hides it).
 */
import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

import type { LessonTaskSetup } from "@/admin/contract";
import { opsMock } from "@/admin/mock-ops";
import { AdminLessonsScreen } from "@/admin/screens/lessons";
import {
  DEFAULT_TASK_INSTRUCTIONS,
  draftStore,
  dueLine,
  editorFrom,
  formatDueIST,
  fromIst,
  istParts,
  pickKind,
  removeOption,
  taskProblem,
  taskSummary,
  togglePart,
} from "@/admin/task-editor";
import { session } from "@/auth";
import { memoryStore } from "@/lib/storage";
import { render } from "./utils";

const base = (): LessonTaskSetup => ({
  on: true,
  kind: "text",
  parts: ["text"],
  instructions: "Write what you learned from this lecture and how you would use it.",
  dueHours: 72,
  dueMoved: false,
  dueAt: null,
  allowLate: true,
  required: true,
  lockWatched: false,
  objectives: "",
  prompts: [],
  guidelines: "",
  minWords: null,
  maxWords: null,
  rubric: "",
  maxMarks: null,
  resubmit: "until_accepted",
  quiz: [],
});

describe("task editor rules", () => {
  it("picking a kind keeps written instructions, else starts from the kind's own, and a quiz gets a first question", () => {
    const q = pickKind(base(), "quiz");
    expect(q.instructions).toBe(DEFAULT_TASK_INSTRUCTIONS.quiz);
    expect(q.quiz).toHaveLength(1);
    const own = pickKind({ ...base(), instructions: "My own words" }, "linkedin");
    expect(own.instructions).toBe("My own words");
    expect(pickKind(base(), "none").on).toBe(false);
    expect(pickKind({ ...base(), parts: [] }, "custom").parts).toEqual(["text"]);
  });

  it("removing an option moves the right answer with it", () => {
    const q = { id: "a", q: "Q", options: ["a", "b", "c"], answer: 2, why: "" };
    expect(removeOption(q, 0)).toMatchObject({ options: ["b", "c"], answer: 1 });
    expect(removeOption(q, 2)).toMatchObject({ answer: null });
    expect(removeOption({ ...q, options: ["a", "b"] }, 0).options).toHaveLength(2);
    expect(togglePart(["file"], "text")).toEqual(["text", "file"]);
  });

  it("checks in the website's words", () => {
    expect(taskProblem({ ...base(), instructions: "  " })).toBe("Add instructions for the task, or choose No task.");
    expect(taskProblem({ ...base(), on: false, instructions: "" })).toBeNull();
    expect(taskProblem({ ...base(), minWords: 300, maxWords: 100 })).toBe("The fewest words can't be more than the most words.");
    expect(taskProblem({ ...base(), maxMarks: 2000 })).toBe("Marks must be a whole number from 1 to 1000, or left empty.");
    const quiz = { ...base(), kind: "quiz" as const, quiz: [{ id: "a", q: "Q", options: ["x", "y"], answer: null, why: "" }] };
    expect(taskProblem(quiz)).toBe("Pick the right option for question 1.");
    expect(taskProblem({ ...quiz, quiz: [{ ...quiz.quiz[0]!, options: ["x", " "], answer: 0 }] })).toBe("Question 1 has an empty option.");
    expect(taskProblem({ ...quiz, quiz: [] })).toBe("Add at least one question.");
  });

  it("due time on the India clock, both ways", () => {
    const at = fromIst("2027-01-05", "18:00");
    expect(at).toBe("2027-01-05T12:30:00.000Z");
    expect(istParts(at)).toEqual({ day: "2027-01-05", time: "18:00" });
    expect(formatDueIST(at)).toBe("Tue 5 Jan, 6:00 pm");
    expect(fromIst("2027-01-05", "25:00")).toBeNull();
    expect(dueLine({ dueMoved: false, dueAt: null, dueHours: 48 }, false)).toBe("Due 48 hours after students can watch it. Due date is set when you open the lecture.");
    expect(dueLine({ dueMoved: true, dueAt: null, dueHours: 48 }, true)).toBe("No due time.");
    expect(dueLine({ dueMoved: true, dueAt: at, dueHours: null }, true)).toBe("Due Tue 5 Jan, 6:00 pm India time.");
  });

  it("reads an odd answer safely and says what the task is", () => {
    const e = editorFrom({ setup: { kind: "nope", quiz: [{ q: "Q", options: ["a"], answer: 7 }] }, exists: true, live: true }, "l1");
    expect(e.setup.kind).toBe("linkedin");
    expect(e.setup.quiz[0]!.answer).toBeNull();
    expect(taskSummary({ exists: false, live: false, setup: e.setup })).toBe("No task for this lecture.");
    expect(taskSummary({ exists: true, live: false, setup: { ...e.setup, kind: "quiz" } })).toBe("Quiz. Hidden from students.");
  });

  it("keeps a draft until it matches the saved task again", async () => {
    const store = memoryStore();
    const d = draftStore(store);
    await d.write("l1", { base: base(), setup: { ...base(), instructions: "Changed" }, at: 1 });
    expect((await d.read("l1"))?.setup.instructions).toBe("Changed");
    await d.write("l1", { base: base(), setup: base(), at: 2 });
    expect(await d.read("l1")).toBeNull();
  });
});

const signIn = async (email: string) => {
  if (session.store.get().phase !== "visitor" && session.store.get().phase !== "loading") await session.signOut();
  await session.signIn(email, "pw");
  await session.choosePin("2580");
};

describe("task editor screen (Super Admin)", () => {
  beforeAll(() => signIn("admin@example.com"));
  beforeEach(async () => {
    opsMock.reset();
    await AsyncStorage.clear();
  });

  it("sets up a quiz with the right answers, shows it, and Undo takes it back", async () => {
    await render(<AdminLessonsScreen />);
    await fireEvent.press(await screen.findByTestId("lesson-l1"));
    expect(await screen.findByText("No task for this lecture.")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("lesson-task-edit"));
    await fireEvent.press(await screen.findByTestId("task-kind-quiz"));
    await fireEvent.changeText(screen.getByTestId("quiz-text-1"), "Which comes first in a mental state examination?");
    await fireEvent.changeText(screen.getByTestId("quiz-opt-1-1"), "Appearance and behaviour");
    await fireEvent.changeText(screen.getByTestId("quiz-opt-1-2"), "Cognition");
    // No right answer yet: the website's words, nothing sent.
    await fireEvent.press(screen.getByTestId("task-save"));
    expect(await screen.findByText("Pick the right option for question 1.")).toBeTruthy();
    expect(opsMock.state().tasks.l1).toBeUndefined();
    await fireEvent.press(screen.getByTestId("quiz-right-1-1"));
    await fireEvent.changeText(screen.getByTestId("quiz-why-1"), "It is seen before any question.");
    await fireEvent.press(screen.getByTestId("task-save"));
    await waitFor(() => expect(opsMock.state().tasks.l1?.live).toBe(true));
    expect(opsMock.state().tasks.l1!.setup.quiz[0]).toMatchObject({ q: "Which comes first in a mental state examination?", options: ["Appearance and behaviour", "Cognition"], answer: 0, why: "It is seen before any question." });
    // Undo instead of a confirm: the task is hidden again.
    await fireEvent.press(await screen.findByTestId("lessons-undo-go"));
    await waitFor(() => expect(opsMock.state().tasks.l1?.live).toBe(false));
  });

  it("keeps unsaved edits after the sheet closes by accident", async () => {
    await render(<AdminLessonsScreen />);
    await fireEvent.press(await screen.findByTestId("lesson-l3"));
    await fireEvent.press(await screen.findByTestId("lesson-task-edit"));
    await fireEvent.press(await screen.findByTestId("task-kind-text"));
    await fireEvent.changeText(screen.getByTestId("task-instructions"), "Write one case you saw and what you noticed.");
    await waitFor(async () => expect(await AsyncStorage.getItem("admin-task-draft:l3")).toContain("Write one case"));
    await fireEvent.press(screen.getByTestId("task-close"));
    await fireEvent.press(await screen.findByTestId("lesson-task-edit"));
    expect(await screen.findByTestId("task-draft")).toBeTruthy();
    expect(screen.getByTestId("task-instructions").props.value).toBe("Write one case you saw and what you noticed.");
    // Start again drops them.
    await fireEvent.press(screen.getByTestId("task-draft-discard"));
    // Back to the saved task: hidden, so the block says so and nothing is changed.
    expect(await screen.findByTestId("task-off-line")).toBeTruthy();
    expect(screen.queryByTestId("task-instructions")).toBeNull();
    expect(await AsyncStorage.getItem("admin-task-draft:l3")).toBeNull();
  });

  it("saves the default task for new lectures, with Undo", async () => {
    await render(<AdminLessonsScreen />);
    await fireEvent.press(await screen.findByTestId("lessons-more"));
    await fireEvent.press(await screen.findByTestId("task-default-open"));
    await fireEvent.press(await screen.findByTestId("task-default-kind-text"));
    await fireEvent.changeText(screen.getByTestId("task-default-hours"), "48");
    await fireEvent.press(screen.getByTestId("task-default-save"));
    await waitFor(() => expect(opsMock.state().taskDefault).toMatchObject({ kind: "text", dueHours: 48, instructions: DEFAULT_TASK_INSTRUCTIONS.text }));
    await fireEvent.press(await screen.findByTestId("lessons-undo-go"));
    await waitFor(() => expect(opsMock.state().taskDefault).toMatchObject({ kind: "linkedin", dueHours: 72 }));
  });

  it("an older server: no editor and no Default task button, the rest still works", async () => {
    opsMock.olderTasks(true);
    await render(<AdminLessonsScreen />);
    await fireEvent.press(await screen.findByTestId("lesson-l3"));
    expect(await screen.findByTestId("lesson-task")).toBeTruthy();
    await waitFor(() => expect(screen.queryByTestId("lesson-task-editor")).toBeNull());
    expect(screen.queryByTestId("task-default-open")).toBeNull();
  });
});

describe("task editor screen (View Admin)", () => {
  beforeAll(() => signIn("viewadmin@example.com"));
  beforeEach(() => opsMock.reset());

  it("never shows the editor; the default task reads only", async () => {
    await render(<AdminLessonsScreen />);
    await fireEvent.press(await screen.findByTestId("lessons-more"));
    await fireEvent.press(await screen.findByTestId("task-default-open"));
    expect(await screen.findByTestId("task-default-read")).toBeTruthy();
    expect(screen.queryByTestId("task-default-save")).toBeNull();
    await fireEvent.press(screen.getByTestId("task-default-close"));
    await fireEvent.press(await screen.findByTestId("lesson-l3"));
    expect(screen.queryByTestId("lesson-task-edit")).toBeNull();
  });
});
