// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { clearDraft, useDraft } from "./use-draft";

/**
 * useDraft — localStorage-backed autosave. Tests cover the restore-after-
 * hydration contract, the "saved" signal, and clearing after a submit.
 *
 * jsdom does not ship localStorage in this vitest setup (Node runs without
 * --localstorage-file), so a minimal in-memory shim is installed per suite.
 */
function installStorage() {
  const store = new Map<string, string>();
  const storage = {
    getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
    setItem: (k: string, v: string) => void store.set(k, String(v)),
    removeItem: (k: string) => void store.delete(k),
    clear: () => void store.clear(),
    key: (i: number) => [...store.keys()][i] ?? null,
    get length() {
      return store.size;
    },
  };
  Object.defineProperty(window, "localStorage", {
    value: storage,
    configurable: true,
  });
}

describe("useDraft", () => {
  beforeEach(() => {
    installStorage();
    window.localStorage.clear();
    vi.useRealTimers();
  });

  it("restores a persisted draft after hydration and reports saved=false", () => {
    window.localStorage.setItem("draft:test-key", "unsaved words");
    // Install fake timers BEFORE mount so the deferred restore's setTimeout(0)
    // is a fake timer we control.
    vi.useFakeTimers();
    const { result } = renderHook(() => useDraft("test-key"));
    // Before the deferred restore fires, the default is empty + not-restored.
    expect(result.current.value).toBe("");
    // Fire the deferred restore.
    act(() => {
      vi.advanceTimersByTime(0);
    });
    expect(result.current.restored).toBe(true);
    expect(result.current.value).toBe("unsaved words");
    expect(result.current.saved).toBe(false);
    vi.useRealTimers();
  });

  it("autosaves changes to localStorage once restored", () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useDraft("test-key"));
    // Fire the deferred restore so the autosave effect is armed.
    act(() => {
      vi.advanceTimersByTime(0);
    });
    act(() => {
      result.current.setValue("typed text");
    });
    expect(window.localStorage.getItem("draft:test-key")).toBe("typed text");
    vi.useRealTimers();
  });

  it("clear() empties the field and wipes the persisted draft", () => {
    window.localStorage.setItem("draft:test-key", "stale");
    vi.useFakeTimers();
    const { result } = renderHook(() => useDraft("test-key"));
    act(() => {
      vi.advanceTimersByTime(0);
    });
    act(() => {
      result.current.clear();
    });
    expect(result.current.value).toBe("");
    expect(window.localStorage.getItem("draft:test-key")).toBeNull();
    vi.useRealTimers();
  });

  it("saved is true when nothing has been typed", () => {
    const { result } = renderHook(() => useDraft("test-key"));
    expect(result.current.saved).toBe(true);
  });

  it("a key that changes while mounted keeps each draft to its own key", () => {
    window.localStorage.setItem("draft:reply:b", "kept for b");
    vi.useFakeTimers();
    const { result, rerender } = renderHook(({ k }) => useDraft(k), { initialProps: { k: "reply:a" } });
    act(() => void vi.advanceTimersByTime(0));
    act(() => result.current.setValue("typed for a"));
    expect(window.localStorage.getItem("draft:reply:a")).toBe("typed for a");

    rerender({ k: "reply:b" });
    // At once: nothing of a is shown, and nothing of a is written under b.
    expect(result.current.value).toBe("");
    expect(window.localStorage.getItem("draft:reply:b")).toBe("kept for b");
    act(() => void vi.advanceTimersByTime(0));
    expect(result.current.value).toBe("kept for b");

    rerender({ k: "reply:c" });
    act(() => void vi.advanceTimersByTime(0));
    expect(result.current.value).toBe("");
    expect(window.localStorage.getItem("draft:reply:c")).toBeNull();

    rerender({ k: "reply:a" });
    act(() => void vi.advanceTimersByTime(0));
    expect(result.current.value).toBe("typed for a");
    vi.useRealTimers();
  });

  it("adoptFrom moves a draft from an older key once, and never over a newer draft", () => {
    window.localStorage.setItem("draft:old", "typed before the update");
    vi.useFakeTimers();
    const first = renderHook(() => useDraft("new:u1", "", { adoptFrom: "old" }));
    act(() => void vi.advanceTimersByTime(0));
    expect(first.result.current.value).toBe("typed before the update");
    expect(window.localStorage.getItem("draft:new:u1")).toBe("typed before the update");
    expect(window.localStorage.getItem("draft:old")).toBeNull();
    first.unmount();

    window.localStorage.setItem("draft:old", "older text");
    window.localStorage.setItem("draft:new:u2", "newer text");
    const second = renderHook(() => useDraft("new:u2", "", { adoptFrom: "old" }));
    act(() => void vi.advanceTimersByTime(0));
    expect(second.result.current.value).toBe("newer text");
    expect(window.localStorage.getItem("draft:old")).toBeNull();
    vi.useRealTimers();
  });

  it("clearDraft removes a stored draft by key", () => {
    window.localStorage.setItem("draft:gone", "x");
    clearDraft("gone");
    expect(window.localStorage.getItem("draft:gone")).toBeNull();
  });
});
