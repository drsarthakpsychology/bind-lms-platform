// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
vi.mock("@/lib/auth/actions", () => ({ logout: vi.fn() }));
const a = vi.hoisted(() => ({ go: vi.fn(async (_n: string, _t: boolean) => ({ error: null as string | null })), ask: vi.fn(async (_n: string, _r: string, _k: string) => ({ error: null as string | null })) }));
vi.mock("@/lib/profile-number/actions", () => ({ continueWithNumber: a.go, hideWithReason: a.ask }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
import { NumberGate } from "./number-gate";

const show = (over = {}) => render(<NumberGate why="told" number="9876543210" hidden={false} whatsappHref="https://wa.me/1" {...over} />);
beforeEach(() => vi.clearAllMocks());

describe("the page about the number", () => {
  it("says who sees it, holds the number to correct, and has one way on: Continue", async () => {
    show();
    expect(screen.getByText("Your OPD team and your team lead can see your number, so that you can reach each other.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /later|skip|close/i })).toBeNull();
    fireEvent.change(screen.getByLabelText("Mobile number with WhatsApp"), { target: { value: "9876500000" } });
    a.go.mockResolvedValueOnce({ error: "This number is not complete." });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Continue" })));
    expect(screen.getByRole("alert").textContent).toBe("This number is not complete.");
    expect(refresh).not.toHaveBeenCalled();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Continue" })));
    expect(a.go).toHaveBeenLastCalledWith("9876500000", true);
    expect(refresh).toHaveBeenCalled();
  });

  it("a reason goes to Kavya once, and they go on at once", async () => {
    show();
    fireEvent.click(screen.getByRole("button", { name: "Tell Kavya" }));
    fireEvent.change(screen.getByLabelText("Why should your team not have it?"), { target: { value: "Somebody there calls me at night" } });
    a.ask.mockResolvedValueOnce({ error: "No" });
    const send = () => act(async () => fireEvent.click(screen.getByRole("button", { name: "Hide it and go on" })));
    await send();
    await send();
    expect(a.ask.mock.calls[1]!.slice(0, 2)).toEqual(["9876543210", "Somebody there calls me at night"]);
    expect(new Set(a.ask.mock.calls.map((c) => c[2])).size).toBe(1);
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(a.go).not.toHaveBeenCalled();
  });

  it("does not speak of a team where there is none, or where it was hidden", () => {
    show({ why: "missing", number: null, hidden: true });
    expect(screen.getByText(/Other students do not see it/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Tell Kavya" })).toBeNull();
  });
});
