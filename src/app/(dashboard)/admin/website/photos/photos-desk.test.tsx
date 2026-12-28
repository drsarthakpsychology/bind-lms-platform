// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import type { SitePhoto, SitePhotosAdmin } from "@/lib/site-photos/rules";

const up = vi.hoisted(() => vi.fn<(...sent: unknown[]) => Promise<{ error: null }>>(async () => ({ error: null })));
vi.mock("@/lib/supabase/client", () => ({ createClient: () => ({ storage: { from: () => ({ uploadToSignedUrl: up }) } }) }));
const refresh = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
const toasts = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock("sonner", () => ({ toast: toasts }));
import { PhotosDesk, type PhotosActions } from "./photos-desk";

vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
afterEach(cleanup);
const photo = (id: string, people: string[], hiddenAt: string | null = null, over: Partial<SitePhoto> = {}): SitePhoto => ({ id, alt: "", url: `/${id}`, whole: true, people, hiddenAt, hiddenFor: [], on: ["Home"], shape: 0.8, ...over });
const data = (over: Partial<SitePhotosAdmin> = {}): SitePhotosAdmin => ({ ready: true, off: false, photos: [photo("16", ["S07", "S08"]), photo("350", ["S07"]), photo("99", [], "t1")], wanted: 50, missing: [], loose: [], ...over });
const acts = (over: Partial<PhotosActions> = {}): PhotosActions => ({ prepare: vi.fn(), unpack: vi.fn(), hide: vi.fn(async () => ({ ok: true as const, data: { count: 2, now: data() } })), show: vi.fn(async () => ({ ok: true as const, data: { count: 1, now: data() } })), finish: vi.fn(), ...over });

it("hiding asks: only this picture, or every picture of this person; two presses send once", async () => {
  const a = acts();
  render(<PhotosDesk data={data()} actions={a} />);
  fireEvent.click(screen.getByRole("button", { name: "Hide picture 350" }));
  expect(a.hide).not.toHaveBeenCalled();
  screen.getByRole("button", { name: "Hide only this picture" });
  const all = screen.getByRole("button", { name: "Hide every picture of this person (2)" });
  fireEvent.click(all);
  fireEvent.click(all);
  expect(a.hide).toHaveBeenCalledTimes(1);
  expect(a.hide).toHaveBeenCalledWith({ id: "350", person: "S07" });
  await waitFor(() => expect(screen.queryByRole("button", { name: "Hide only this picture" })).toBeNull());
});

it("in a group he chooses the person; a hidden one comes back only after a question", async () => {
  const a = acts();
  render(<PhotosDesk data={data()} actions={a} />);
  fireEvent.click(screen.getByRole("button", { name: "Hide picture 16" }));
  screen.getByRole("button", { name: "Hide every picture of person S07 (2)" });
  screen.getByRole("button", { name: "Hide every picture of person S08 (1)" });
  fireEvent.click(screen.getByRole("button", { name: "Back" }));
  await waitFor(() => expect(screen.queryByRole("button", { name: "Back" })).toBeNull());
  fireEvent.click(screen.getByRole("button", { name: "Show picture 99 again" }));
  fireEvent.click(screen.getByRole("button", { name: "Show it again" }));
  await waitFor(() => expect(a.show).toHaveBeenCalledWith({ id: "99", hiddenAt: "t1" }));
});

it("sends the zip straight to the private folder and says how many are in", async () => {
  const a = acts({ prepare: vi.fn(async () => ({ ok: true as const, data: { path: "inbox/x.zip", token: "t" } })), unpack: vi.fn(async () => ({ ok: true as const, data: { said: { pictures: 52, hidden: ["702"], unnamed: [] }, now: data() } })) });
  render(<PhotosDesk data={data({ missing: [{ id: "12", on: ["Home", "Online"] }] })} actions={a} />);
  screen.getByText("49 of 50 pictures are in.");
  screen.getByText("Missing: 12");
  screen.getByText("12: Home, Online");
  fireEvent.change(screen.getByLabelText("Send a zip with pictures"), { target: { files: [new File(["x"], "my.zip", { type: "application/x-zip-compressed" })] } });
  await screen.findByText("52 pictures are in.");
  expect((up.mock.calls[0]![2] as File).type).toBe("application/zip");
  expect(a.unpack).toHaveBeenCalledWith("inbox/x.zip");
  screen.getByText("Came in hidden, because the person is hidden: 702.");
});

it("hiding failed half way: the page is read again and offers to finish", async () => {
  const a = acts({ hide: vi.fn(async () => ({ ok: false as const, error: "Press Finish hiding." })) });
  const { rerender } = render(<PhotosDesk data={data()} actions={a} />);
  fireEvent.click(screen.getByRole("button", { name: "Hide picture 350" }));
  fireEvent.click(screen.getByRole("button", { name: "Hide only this picture" }));
  await waitFor(() => expect(refresh).toHaveBeenCalled());
  rerender(<PhotosDesk data={data({ loose: ["350"] })} actions={a} />);
  screen.getByRole("button", { name: "Finish hiding" });
});

it("undo brings back what one press hid", async () => {
  const now = data({ photos: [photo("16", ["S07", "S08"], "t2", { hiddenFor: ["S07"] }), photo("350", ["S07"], "t3", { hiddenFor: ["S07"] })] });
  const a = acts({ hide: vi.fn(async () => ({ ok: true as const, data: { count: 2, now } })) });
  render(<PhotosDesk data={data()} actions={a} />);
  fireEvent.click(screen.getByRole("button", { name: "Hide picture 350" }));
  fireEvent.click(screen.getByRole("button", { name: "Hide every picture of this person (2)" }));
  await waitFor(() => expect(toasts.success).toHaveBeenLastCalledWith("2 pictures are hidden.", expect.anything()));
  const { action } = toasts.success.mock.lastCall![1] as { action: { label: string; onClick: () => void } };
  expect(action.label).toBe("Undo");
  act(() => action.onClick());
  await waitFor(() => expect(a.show).toHaveBeenCalledWith({ id: "350", person: "S07", hiddenAt: "t3" }));
});

it("a hidden person comes back with every picture, or with one", async () => {
  const a = acts();
  render(<PhotosDesk data={data({ photos: [photo("16", ["S07"], "t2", { hiddenFor: ["S07"] }), photo("350", ["S07"], "t3", { hiddenFor: ["S07"] })] })} actions={a} />);
  fireEvent.click(screen.getByRole("button", { name: "Show picture 16 again" }));
  screen.getByRole("button", { name: "Show only this picture" });
  fireEvent.click(screen.getByRole("button", { name: "Show every picture of this person again (2)" }));
  await waitFor(() => expect(a.show).toHaveBeenCalledWith({ id: "16", person: "S07", hiddenAt: "t2" }));
});

it("shows only the pictures of one place", () => {
  render(<PhotosDesk data={data({ photos: [photo("1", []), photo("2", [], null, { on: ["In class"] }), photo("3", [], null, { on: ["Fees and dates", "Home"] }), photo("4", [], null, { on: [] })] })} actions={acts()} />);
  const ids = () => screen.getAllByRole("button", { name: /^Hide picture/ }).map((b) => b.getAttribute("aria-label")!.slice(13));
  expect(screen.getAllByRole("button", { pressed: false }).map((b) => b.textContent)).toEqual(["Home", "In class", "Other pages", "On no page"]);
  for (const [name, want] of [["Home", ["1", "3"]], ["In class", ["2"]], ["Other pages", ["3"]], ["On no page", ["4"]], ["All", ["1", "2", "3", "4"]]] as const) {
    fireEvent.click(screen.getByRole("button", { name }));
    expect(ids()).toEqual(want);
  }
});
