/**
 * Edit details on a student's page: one button, a short form, the sign-in email
 * shown but not editable, field errors from the server, view admins see no button.
 */
import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import * as React from "react";

import { StudentDetailsBlock } from "@/admin/screens/student-details";
import { studentDetailsFrom } from "@/admin/safe";
import { mock } from "@/api/mock/server";
import { session } from "@/auth";
import { render } from "./utils";

async function signInAs(email: string) {
  if (session.store.get().phase !== "visitor" && session.store.get().phase !== "loading") await session.signOut();
  await session.signIn(email, "pw");
  await session.choosePin("2580");
}

beforeAll(async () => {
  await session.boot();
});
beforeEach(() => {
  mock.reset();
});

it("refuses an answer without the values, so a save cannot wipe them", () => {
  expect(() => studentDetailsFrom({})).toThrow();
});

describe("as the Super Admin", () => {
  beforeAll(async () => {
    await signInAs("admin@example.com");
  });

  it("opens the form, shows a field error, then saves", async () => {
    await render(<StudentDetailsBlock id="u1" />);
    await fireEvent.press(await screen.findByTestId("edit-details"));
    await fireEvent.changeText(screen.getByTestId("edit-full_name"), "A");
    await fireEvent.press(screen.getByTestId("edit-details-save"));
    expect(await screen.findByText("Write their first and last name.")).toBeTruthy();
    await fireEvent.changeText(screen.getByTestId("edit-full_name"), "Aanya K Sharma");
    await fireEvent.press(screen.getByTestId("edit-state"));
    await fireEvent.press(await screen.findByTestId("option-Maharashtra"));
    await waitFor(() => expect(screen.getByTestId("edit-details-save").props.accessibilityState.disabled).toBeFalsy());
    await fireEvent.press(screen.getByTestId("edit-details-save"));
    await waitFor(() => expect(screen.queryByTestId("edit-details-save")).toBeNull(), { timeout: 4000 });
  });
});

describe("sign-in email and roll number", () => {
  beforeAll(() => signInAs("admin@example.com"));

  it("changes one at a time, each with its own Save", async () => {
    await render(<StudentDetailsBlock id="u1" />);
    await fireEvent.press(await screen.findByTestId("edit-details"));
    await fireEvent.press(await screen.findByTestId("edit-email"));
    await fireEvent.changeText(await screen.findByTestId("change-email"), "not an email");
    await fireEvent.press(screen.getByTestId("change-save"));
    expect(await screen.findByText("Type a full email address.")).toBeTruthy();
    await fireEvent.changeText(screen.getByTestId("change-email"), "aanya.new@example.com");
    await fireEvent.press(screen.getByTestId("change-save"));
    await fireEvent.press(await screen.findByTestId("edit-roll"));
    await fireEvent.changeText(await screen.findByTestId("change-rollNumber"), "VIBHA-000999");
    await fireEvent.press(screen.getByTestId("change-save"));
    expect(await screen.findByText("VIBHA-000999")).toBeTruthy();
    expect(screen.getByText("aanya.new@example.com")).toBeTruthy();
  });
});

describe("as a View Admin", () => {
  beforeAll(async () => {
    await signInAs("viewadmin@example.com");
  });
  it("sees the details but no button", async () => {
    await render(<StudentDetailsBlock id="u1" />);
    expect(await screen.findByTestId("student-details")).toBeTruthy();
    expect(screen.queryByTestId("edit-details")).toBeNull();
  });
});
