// @vitest-environment jsdom
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ address: "", link: vi.fn(async () => ({})), status: vi.fn(async () => ({})), remove: vi.fn(async (): Promise<{ error?: string }> => ({})) }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn(), push: vi.fn(), replace: vi.fn() }), usePathname: () => "/admin/students", useSearchParams: () => new URLSearchParams(h.address) }));
vi.mock("../students/actions", () => ({ setAccountStatus: h.status }));
vi.mock("../cohorts/actions", () => ({ sendLoginLink: h.link }));
vi.mock("../students/bulk-import", () => ({ resetCredentialAction: vi.fn(async () => ({})) }));
vi.mock("../management/actions", () => ({ addAdmin: vi.fn(), removeAdmin: h.remove, resendAdminInvite: vi.fn(), setAdminRole: vi.fn() }));
import { ManagementClient } from "../management/management-client";
import { HiddenBatchesLine } from "./hidden-batches";
import { StudentsTableV2 } from "./students-table";

const row = (id: string, name: string, mobile: string | null) => ({ id, name, email: `${id}@example.com`, roll: null, mobile, account: "active" as const, presence: "today" as const, lastSeen: null, cohorts: [], min7: 0, lecturesDone: 0, lecturesAvailable: 1, scope: "full" as const, expiresAt: null, flags: [] });
const rows = [row("u1", "Asha Rao", "9000000001"), row("u2", "Meera Iyer", null)];
const hidden = { batches: [{ id: "b", name: "Batch B" }], students: 70, people: [{ id: "u9", name: "Kabir Sen", email: "u9@example.com", roll: null, mobile: null, batch: "Batch B" }] };
const browserBox = vi.fn(() => true);
beforeEach(() => {
  vi.clearAllMocks();
  h.address = "";
  vi.stubGlobal("confirm", browserBox);
});

const menu = async (name: string) => act(async () => void fireEvent.keyDown(screen.getByRole("button", { name }), { key: "Enter" }));

it("an opened row has Call, then Message, and WhatsApp under the dots; no number, no Call", async () => {
  render(<StudentsTableV2 rows={rows} cohorts={[]} canWrite />);
  fireEvent.click(screen.getByRole("button", { name: "Show details for Asha Rao" }));
  expect(screen.getByRole("link", { name: "Call Asha Rao, +91 9000000001" })).toHaveAttribute("href", "tel:+919000000001");
  expect(screen.getByRole("link", { name: "Message Asha Rao" })).toHaveAttribute("href", "/admin/emails?folder=notify&to=u1%40example.com");
  await menu("More for Asha Rao");
  expect(screen.getAllByRole("menuitem")[0]).toHaveTextContent("WhatsApp");
  fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
  fireEvent.click(screen.getByRole("button", { name: "Show details for Meera Iyer" }));
  expect(screen.queryByRole("link", { name: /^Call/ })).toBeNull();
  expect(screen.getByText("Not given")).toBeInTheDocument();
});

it("no login button on a row; inside it the link asks first, and nothing goes out on Cancel", async () => {
  render(<StudentsTableV2 rows={rows} cohorts={[]} canWrite />);
  expect(screen.queryByRole("button", { name: /login/i })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Show details for Asha Rao" }));
  const ask = async () => {
    await menu("More for Asha Rao");
    await act(async () => void fireEvent.click(screen.getByRole("menuitem", { name: /^Send login link/ })));
    return screen.findByRole("dialog", { name: "Email Asha Rao a login link?" });
  };
  fireEvent.click(within(await ask()).getByRole("button", { name: "Cancel" }));
  expect(h.link).not.toHaveBeenCalled();
  const again = await ask();
  await act(async () => void fireEvent.click(within(again).getByRole("button", { name: "Send the link" })));
  expect(h.link).toHaveBeenCalledWith("u1@example.com");
});

it("says a batch is hidden, and that a searched student is in it", () => {
  render(<><HiddenBatchesLine hidden={hidden} /><StudentsTableV2 rows={rows} cohorts={[]} canWrite hidden={hidden} /></>);
  expect(screen.getByText(/1 batch is hidden \(70 students\)\./)).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Show" })).toHaveAttribute("href", "/admin/cohorts#batches-i-see");
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "kabir" } });
  expect(screen.getByText(/Kabir Sen is in Batch B, which is hidden\./)).toBeInTheDocument();
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "zzz" } });
  expect(screen.getByText("No students match these filters.")).toBeInTheDocument();
});

it("asks on the shared sheet before pausing, and pauses nobody on Cancel", async () => {
  render(<StudentsTableV2 rows={rows} cohorts={[]} canWrite />);
  fireEvent.click(screen.getAllByRole("checkbox", { name: "Select Asha Rao" })[0]);
  const ask = async () => {
    fireEvent.pointerDown(screen.getByRole("button", { name: "More for the selected students" }), { button: 0, ctrlKey: false, pointerType: "mouse" });
    fireEvent.click(screen.getByRole("menuitem", { name: "Pause sign in" }));
    return screen.findByRole("dialog", { name: "Pause 1 student?" });
  };
  fireEvent.click(within(await ask()).getByRole("button", { name: "Cancel" }));
  expect(h.status).not.toHaveBeenCalled();
  const again = await ask();
  await act(async () => void fireEvent.click(within(again).getByRole("button", { name: "Pause sign in" })));
  await waitFor(() => expect(h.status).toHaveBeenCalledWith("u1", "blocked", expect.any(String)));
  expect(browserBox).not.toHaveBeenCalled();
});

it("asks on the shared sheet before removing an admin, and says when it failed", async () => {
  h.remove.mockRejectedValueOnce(new Error("offline"));
  render(<ManagementClient admins={[{ id: "a2", email: "two@example.com", role: "view_admin", status: "active" } as never]} me={{ id: "a1", email: "one@example.com" }} />);
  fireEvent.click(screen.getByRole("button", { name: "Remove" }));
  const box = await screen.findByRole("dialog", { name: "Remove two@example.com?" });
  expect(h.remove).not.toHaveBeenCalled();
  await act(async () => void fireEvent.click(within(box).getByRole("button", { name: "Remove" })));
  expect(h.remove).toHaveBeenCalledWith("a2");
  expect(await screen.findByText(/Could not reach the server/)).toBeInTheDocument();
  expect(browserBox).not.toHaveBeenCalled();
});

it("back from a student: the search and the filter stand as the address says", () => {
  h.address = "q=asha";
  const r = render(<StudentsTableV2 rows={rows} cohorts={[]} canWrite />);
  expect(screen.getByRole("searchbox")).toHaveValue("asha");
  expect(screen.queryByText("Meera Iyer")).toBeNull();
  r.unmount();
  h.address = "filter=number";
  render(<StudentsTableV2 rows={rows} cohorts={[]} canWrite />);
  expect(screen.queryByText("Asha Rao")).toBeNull();
  expect(screen.getAllByText("Meera Iyer").length).toBeGreaterThan(0);
});
