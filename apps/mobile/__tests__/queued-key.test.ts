import { QueryClient } from "@tanstack/react-query";

const mockPost = jest.fn();
jest.mock("@/auth", () => ({
  api: { post: (...a: unknown[]) => mockPost(...a), put: jest.fn(), del: jest.fn() },
  beforeSignOut: () => undefined,
  onSignedOut: () => () => undefined,
  session: { hasTokens: () => true },
}));
jest.mock("@/api/queries", () => ({
  queryClient: new (jest.requireActual("@tanstack/react-query").QueryClient)() as QueryClient,
  retryDelay: () => 0,
  shouldRetryWrite: (n: number) => n < 2,
}));

import { bodyOf, queueWrite } from "@/api/queued";

beforeEach(() => mockPost.mockReset());

describe("queued practice records carry one key (integrity-10)", () => {
  it("a retry after a lost answer sends the same clientId", async () => {
    mockPost.mockRejectedValueOnce(new Error("network")).mockResolvedValueOnce({ ok: true });
    await queueWrite({ method: "POST", path: "/practise/records/quiz", body: { itemId: "q1", chosen: 1, correct: true } });
    expect(mockPost).toHaveBeenCalledTimes(2);
    const [a, b] = mockPost.mock.calls.map((c) => c[1] as { clientId?: string }) as [{ clientId?: string }, { clientId?: string }];
    expect(a.clientId).toMatch(/^[A-Za-z0-9_.:-]{8,100}$/);
    expect(b.clientId).toBe(a.clientId);
  });

  it("two separate attempts get different keys", async () => {
    mockPost.mockResolvedValue({ ok: true });
    await queueWrite({ method: "POST", path: "/practise/records/osce", body: { slug: "s" } });
    await queueWrite({ method: "POST", path: "/practise/records/osce", body: { slug: "s" } });
    const keys = mockPost.mock.calls.map((c) => (c[1] as { clientId: string }).clientId);
    expect(new Set(keys).size).toBe(2);
  });

  it("other writes are sent unchanged", () => {
    expect(bodyOf({ method: "POST", path: "/wall/react", body: { on: true }, key: "wkey-1234" })).toEqual({ on: true });
    expect(bodyOf({ method: "PUT", path: "/practise/records/quiz", body: { x: 1 }, key: "wkey-1234" })).toEqual({ x: 1 });
  });
});
