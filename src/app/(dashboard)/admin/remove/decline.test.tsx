// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

/** Declining a request to delete an account: a reason can be written, and it goes with the answer. */
const h = vi.hoisted(() => ({ decline: vi.fn(async (..._a: unknown[]) => ({ error: null as string | null })), refresh: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: h.refresh }) }));
vi.mock("./actions", () => ({ declineDeletion: h.decline }));
vi.mock("@/components/admin/end-sheet", () => ({ EndButton: ({ label }: { label?: string }) => <button type="button">{label}</button> }));

import type { RemovalData } from "@/lib/people/removal";
import { RemoveClient } from "./remove-client";

const data: RemovalData = { people: [], requestsReady: true, activeSupers: 1, requests: [{ id: "r1", userId: "s1", name: "Asha Rao", email: null, reason: null, status: "open", createdAt: "2026-12-20T00:00:00Z", handledAt: null, accountGone: false, confirmWord: "Asha Rao", certificates: 0 }] };
afterEach(cleanup);

describe("declining", () => {
  it("asks for an optional reason and sends it", async () => {
    render(<RemoveClient data={data} batches={[]} canWrite />);
    fireEvent.click(screen.getByRole("button", { name: "Decline Asha Rao" }));
    expect(h.decline).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText("Reason for the student (optional)"), { target: { value: " Your certificate is on its way " } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Decline" })));
    expect(h.decline).toHaveBeenCalledWith("r1", "Your certificate is on its way");
    expect(h.refresh).toHaveBeenCalled();
  });
});
