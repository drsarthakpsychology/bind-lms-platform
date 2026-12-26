// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const add = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => undefined }) }));
vi.mock("./actions", () => ({ addAdmin: add, removeAdmin: vi.fn(), resendAdminInvite: vi.fn(), setAdminRole: vi.fn() }));
import { AdminsV2 } from "./admins-v2";

const CONFIRM = { error: "Asha Rao is a student with this email. Nothing was changed.", confirm: { userId: "s1", name: "Asha Rao", was: "student" } };
beforeEach(() => add.mockReset().mockResolvedValueOnce(CONFIRM).mockResolvedValueOnce({ error: null }));
afterEach(cleanup);

const start = async () => {
  render(<AdminsV2 admins={[]} me={{ id: "me", email: "me@x.co" }} />);
  fireEvent.change(screen.getByPlaceholderText("name@example.com"), { target: { value: "asha@x.co" } });
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Add" })));
};

describe("a student's email in Add an administrator", () => {
  it("asks with the student's name, and goes on only after yes", async () => {
    await start();
    expect(screen.getByRole("dialog").textContent).toContain("Asha Rao is a student");
    expect(add).toHaveBeenCalledTimes(1);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Yes, make them an admin" })));
    expect(add).toHaveBeenLastCalledWith("asha@x.co", "view_admin", "s1");
    expect(screen.getByRole("status").textContent).toContain("Asha Rao is now View Admin");
  });
  it("Cancel changes nothing", async () => {
    await start();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Cancel" })));
    expect(add).toHaveBeenCalledTimes(1);
  });
});
