/** In its own file: after a full removal, later screens in the same file do not load their list (see remove-people.test.tsx). */
import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import * as React from "react";

import { RemoveBlock } from "@/admin/screens/remove";
import { removeMock } from "@/admin/remove-mock";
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

describe("as the Super Admin", () => {
  beforeAll(async () => {
    await signInAs("admin@example.com");
  });

  it("delete stays off until the name is typed, then deletes", async () => {
    await render(<RemoveBlock id="s1" name="Aanya Sharma" />);
    fireEvent.press(await screen.findByTestId("remove-open"));
    fireEvent.press(await screen.findByTestId("remove-pick-delete"));
    // Two clear choices: keep everything, or delete everything. Delete says the certificates go too.
    expect(await screen.findByText("Removes their certificates. The check page then finds nothing.")).toBeTruthy();
    fireEvent.press(screen.getByTestId("remove-confirm"));
    expect(removeMock.state().people.some((p) => p.id === "s1")).toBe(true);
    fireEvent.changeText(screen.getByTestId("remove-typed"), "aanya sharma");
    await waitFor(() => expect(screen.getByTestId("remove-confirm").props.accessibilityState.disabled).toBe(false));
    fireEvent.press(screen.getByTestId("remove-confirm"));
    await waitFor(() => expect(removeMock.state().people.some((p) => p.id === "s1")).toBe(false));
  });
});
