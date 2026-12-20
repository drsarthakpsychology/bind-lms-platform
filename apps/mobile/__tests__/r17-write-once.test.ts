/**
 * Round 17: every write is named once ("Sending a write once" in
 * docs/app/API_CONTRACT.md), so the server does it once however often it is
 * sent: the same key on every try, a new key for a new action.
 */
import { createClient, onWriteConflict, WRITE_KEY_HEADER, type RawRequest, type RawResponse } from "@/api/client";
import type { AuthTokens, SaveItem } from "@/api/contract";
import { ApiFailure } from "@/api/errors";
import { createOutbox } from "@/lib/outbox";

const tokens: AuthTokens = { accessToken: "A", refreshToken: "R", expiresIn: 3600, expiresAt: new Date(Date.now() + 3600_000).toISOString() };
const ok = (data: unknown = {}): RawResponse => ({ status: 200, json: { ok: true, data } });
const fail = (status: number, code: string, message = "x"): RawResponse => ({ status, json: { ok: false, error: { code, message } } });

function client(answer: (r: RawRequest, n: number) => RawResponse | Promise<RawResponse>) {
  const seen: RawRequest[] = [];
  const api = createClient({
    transport: async (r) => {
      seen.push(r);
      return answer(r, seen.length);
    },
    tokens: { get: () => tokens, set: async () => undefined, deviceId: () => "d".repeat(16) },
  });
  const keys = () => seen.filter((r) => r.path !== "/auth/refresh").map((r) => r.headers[WRITE_KEY_HEADER]);
  return { api, seen, keys };
}

describe("a write carries its own key", () => {
  it("POST, PUT and PATCH carry one in the server's format; GET and DELETE carry none", async () => {
    const { api, seen } = client(() => ok());
    await api.post("/doubts", { title: "t" });
    await api.put("/me", { a: 1 });
    await api.patch("/me", { a: 2 });
    await api.get("/home");
    await api.del("/x");
    const k = seen.map((r) => r.headers[WRITE_KEY_HEADER]);
    for (const key of k.slice(0, 3)) expect(key).toMatch(/^[A-Za-z0-9_.:-]{8,100}$/);
    expect(new Set(k.slice(0, 3)).size).toBe(3);
    expect(k[3]).toBeUndefined();
    expect(k[4]).toBeUndefined();
  });

  it("Try again after a lost answer sends the same key; after it lands, the same words again are a new write", async () => {
    const { api, keys } = client((_r, n) => {
      if (n === 1) throw new ApiFailure("network", "No internet.");
      if (n === 2) return fail(500, "server_error");
      return ok({ id: "d1" });
    });
    const body = { title: "Why does lithium need blood tests?" };
    await expect(api.post("/doubts", body)).rejects.toMatchObject({ code: "network" });
    await expect(api.post("/doubts", body)).rejects.toMatchObject({ code: "server_error" });
    await api.post("/doubts", body);
    await api.post("/doubts", body);
    const k = keys();
    expect(k[0]).toBe(k[1]);
    expect(k[1]).toBe(k[2]);
    expect(k[3]).not.toBe(k[2]);
  });

  it("a write the server refused is not the same write next time, and a changed body is a new write", async () => {
    const { api, keys } = client((_r, n) => (n === 1 ? fail(400, "bad_request") : n === 2 ? Promise.reject(new ApiFailure("network", "x")) : ok()));
    await expect(api.post("/doubts", { title: "a" })).rejects.toMatchObject({ code: "bad_request" });
    await expect(api.post("/doubts", { title: "a" })).rejects.toMatchObject({ code: "network" });
    await api.post("/doubts", { title: "a, edited" });
    const k = keys();
    expect(k[1]).not.toBe(k[0]);
    expect(k[2]).not.toBe(k[1]);
  });

  it("the send again after renewing the sign-in is the same write", async () => {
    const { api, keys } = client((r, n) => (r.path === "/auth/refresh" ? ok({ tokens }) : n === 1 ? fail(401, "token_expired") : ok()));
    await api.post("/wall/posts", { content: "hello" });
    const k = keys();
    expect(k).toHaveLength(2);
    expect(k[0]).toBe(k[1]);
  });

  it("a caller's own key is used as given (queued writes, the hand-in)", async () => {
    const { api, keys } = client(() => ok());
    await api.post("/wall/reactions", { postId: "p", reaction: "heart" }, { key: "w-kept-across-restarts" });
    expect(keys()).toEqual(["w-kept-across-restarts"]);
  });

  it("409 on a write asks the screens to read again and is not sent again", async () => {
    const { api, seen } = client(() => fail(409, "conflict", "That is still being saved. Wait a moment, then check before you send it again."));
    const reload = jest.fn();
    const off = onWriteConflict(reload);
    await expect(api.post("/doubts", { title: "t" })).rejects.toMatchObject({ code: "conflict", message: "That is still being saved. Wait a moment, then check before you send it again." });
    off();
    expect(reload).toHaveBeenCalledWith("/doubts");
    expect(seen).toHaveLength(1);
  });
});

describe("the save outbox", () => {
  const mem = () => {
    const m = new Map<string, string>();
    return { get: async (k: string) => m.get(k) ?? null, set: async (k: string, v: string) => void m.set(k, v), remove: async (k: string) => void m.delete(k) };
  };
  const item = (lessonId: string): Omit<SaveItem, "id"> => ({ kind: "complete", payload: { lessonId } }) as Omit<SaveItem, "id">;

  it("the same batch sent again, also after the app was closed, carries the same key; a new batch a new one", async () => {
    const store = mem();
    const keys: string[] = [];
    let up = false;
    const post = async (items: SaveItem[], key: string) => {
      keys.push(key);
      if (!up) throw new ApiFailure("network", "No internet.");
      return { results: items.map((i) => ({ id: i.id, status: "ok" as const })) };
    };
    const a = createOutbox({ store: store as never, post, schedule: () => undefined });
    await a.add(item("l1"));
    await a.flush();
    await a.flush();
    // The app is closed and opened again: the batch and its key were kept on the phone.
    const b = createOutbox({ store: store as never, post, schedule: () => undefined });
    up = true;
    await b.flush();
    expect(keys.length).toBeGreaterThanOrEqual(3);
    expect(new Set(keys).size).toBe(1);
    await b.add(item("l2"));
    await b.flush();
    expect(keys[keys.length - 1]).not.toBe(keys[0]);
  });
});
