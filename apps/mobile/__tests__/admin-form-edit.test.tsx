import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import * as React from "react";

import { router, useLocalSearchParams } from "expo-router";
import { formProblem, makeKey, moveQ, removeQ, saveQ, toQs } from "@/admin/form-build";
import { adminMock } from "@/admin/mock";
import { AdminFormEditScreen } from "@/admin/screens/form-edit";
import { AdminFormScreen } from "@/admin/screens/forms";
import { session } from "@/auth";
import { render } from "./utils";

const params = useLocalSearchParams as jest.Mock;
beforeAll(async () => {
  await session.boot();
  await session.signIn("admin@example.com", "pw");
  await session.choosePin("2580");
});
beforeEach(() => adminMock.reset());

describe("the form maker's rules", () => {
  const list = toQs([
    { key: "a", type: "single_choice", label: "Coming?", required: true, options: ["Yes", "Maybe"] },
    { key: "b", type: "text", label: "Why?", required: false, showIf: { key: "a", is: ["Maybe"] } },
  ]);
  it("new keys never take a used one, and a saved question keeps its key", () => {
    expect(makeKey("Your name?", ["your_name"])).toBe("your_name_2");
    expect(saveQ(list, "a", { ...list[0]!.field, label: "Will you come?" }, [])[0]!.field.key).toBe("a");
  });
  it("a question that waits for another follows it", () => {
    expect(saveQ(list, "a", { ...list[0]!.field, options: ["Yes", "Not sure"] }, [])[1]!.field.showIf).toEqual({ key: "a", is: ["Not sure"] });
    expect(removeQ(list, "a")[0]!.field.showIf).toBeUndefined();
    expect(formProblem("T", moveQ(list, "a", 1))).toMatch(/comes after it/);
    expect(formProblem("T", list)).toBeNull();
    expect(formProblem(" ", list)).toMatch(/name/);
  });
});

describe("making a form on the phone", () => {
  it("name, questions, check, saved", async () => {
    params.mockReturnValue({});
    await render(<AdminFormEditScreen />);
    await fireEvent.press(await screen.findByTestId("form-next"));
    expect(await screen.findByText("Give the form a name.")).toBeTruthy();
    await fireEvent.changeText(screen.getByTestId("form-title"), "Workshop");
    await fireEvent.press(screen.getByTestId("form-next"));
    await fireEvent.press(await screen.findByTestId("q-add"));
    await fireEvent.press(await screen.findByTestId("q-done"));
    expect(await screen.findByText("Write the question.")).toBeTruthy();
    await fireEvent.changeText(screen.getByTestId("q-label"), "Which day?");
    await fireEvent.press(screen.getByTestId("q-type"));
    await fireEvent.press(await screen.findByTestId("q-type-single_choice"));
    await fireEvent.changeText(await screen.findByTestId("q-choice-0"), "Saturday");
    await fireEvent.changeText(screen.getByTestId("q-choice-1"), "Sunday");
    await fireEvent.press(screen.getByTestId("q-done"));
    expect(await screen.findByText("Which day?")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("form-next"));
    await fireEvent.press(await screen.findByTestId("form-save"));
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith(expect.stringMatching(/^\/admin\/form\//)));
    const made = [...adminMock.state().formDrafts.values()][0]!;
    expect(made.title).toBe("Workshop");
    expect(made.fields.at(-1)).toMatchObject({ key: "which_day", type: "single_choice", options: ["Saturday", "Sunday"] });
  });

  it("a form with answers is closed, not deleted", async () => {
    params.mockReturnValue({ id: "f1" });
    await render(<AdminFormScreen />);
    await fireEvent.press(await screen.findByTestId("form-more"));
    await fireEvent.press(await screen.findByTestId("form-delete"));
    await fireEvent.press(await screen.findByTestId("confirm-go"));
    await waitFor(() => expect(adminMock.state().forms.find((f) => f.id === "f1")).toMatchObject({ open: false }));
  });
});
