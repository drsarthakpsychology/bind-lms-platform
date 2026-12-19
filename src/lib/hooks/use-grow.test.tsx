// @vitest-environment jsdom
import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useGrow } from "./use-grow";

function Box({ value }: { value: string }) {
  const ref = useGrow(value);
  return <textarea ref={ref} value={value} readOnly />;
}

describe("useGrow", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("sets the height from the text where the browser cannot grow the box by itself", () => {
    vi.stubGlobal("CSS", { supports: () => false });
    const h = vi.spyOn(HTMLTextAreaElement.prototype, "scrollHeight", "get").mockReturnValue(180);
    const { container, rerender } = render(<Box value="one" />);
    expect(container.querySelector("textarea")!.style.height).toBe("180px");
    h.mockReturnValue(320);
    rerender(<Box value={"one\ntwo\nthree"} />);
    expect(container.querySelector("textarea")!.style.height).toBe("320px");
    h.mockRestore();
  });

  it("leaves the box alone where the browser grows it", () => {
    vi.stubGlobal("CSS", { supports: () => true });
    const { container } = render(<Box value="one" />);
    expect(container.querySelector("textarea")!.style.height).toBe("");
  });
});
