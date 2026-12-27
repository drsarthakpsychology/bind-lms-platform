// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams(window.location.search) }));

import { useAddressWord } from "./address";

describe("a list's words in the address", () => {
  beforeEach(() => window.history.replaceState(null, "", "/practice/medicines"));

  it("Back finds the search as it was left, with the other words kept", () => {
    window.history.replaceState(null, "", "/practice/medicines?from=note");
    const first = renderHook(() => useAddressWord<string>("q", ""));
    act(() => first.result.current[1]("lithium"));
    expect(window.location.search).toBe("?from=note&q=lithium");
    first.unmount();
    expect(renderHook(() => useAddressWord<string>("q", "")).result.current[0]).toBe("lithium");
  });

  it("the first choice leaves no word, and an unknown word is ignored", () => {
    window.history.replaceState(null, "", "/courses/c?tab=nonsense");
    const { result } = renderHook(() => useAddressWord("tab", "lectures", ["lectures", "materials"]));
    expect(result.current[0]).toBe("lectures");
    act(() => result.current[1]("materials"));
    expect(window.location.search).toBe("?tab=materials");
    act(() => result.current[1]("lectures"));
    expect(window.location.search).toBe("");
  });
});
