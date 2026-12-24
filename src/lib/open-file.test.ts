// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";

import { openFile } from "./open-file";

afterEach(() => vi.restoreAllMocks());
const tab = () => ({ opener: {} as unknown, location: { href: "" }, close: vi.fn() });

it("opens the tab on the tap, before the server answers", async () => {
  const t = tab();
  const open = vi.spyOn(window, "open").mockReturnValue(t as unknown as Window);
  let answer: (u: string) => void = () => {};
  const done = openFile(() => new Promise((r) => (answer = r)));
  expect(open).toHaveBeenCalledTimes(1);
  answer("https://x.test/file");
  expect(await done).toBe(true);
  expect(t.location.href).toBe("https://x.test/file");
  expect(t.opener).toBeNull();
});
it("closes the empty tab when there is no file or the line drops", async () => {
  const t = tab();
  vi.spyOn(window, "open").mockReturnValue(t as unknown as Window);
  expect(await openFile(async () => null)).toBe(false);
  await expect(openFile(() => Promise.reject(new Error("offline")))).rejects.toThrow("offline");
  expect(t.close).toHaveBeenCalledTimes(2);
});
