/** The journal in the app: the website's entries, written offline, sent once. */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { act, cleanup, fireEvent, screen, waitFor } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import type { Access } from "@/api/contract";
import { ApiFailure } from "@/api/errors";
import { mock } from "@/api/mock/server";
import { api, session } from "@/auth";
import { JournalScreen } from "@/journal/screen";
import { allEntries, createJournal, flushJournal, journalOpen, type JournalEntry } from "@/journal/store";
import { crumb } from "@/lib/breadcrumb";
import { clearAccountKeys } from "@/lib/sign-out-clean";
import { memoryStore } from "@/lib/storage";
import { pathFromLink } from "@/nav/targets";
import { render } from "./utils";

const e = (id: string, content = id): JournalEntry => ({ id, content, moodTag: null, createdAt: "2026-12-23T10:00:00.000Z" });
const offline = () => Promise.reject(new ApiFailure("network", "offline"));

describe("the waiting list", () => {
  const make = (store = memoryStore(), owner = "u1") => {
    const server = new Map<string, JournalEntry>();
    const net = { mode: "ok" as "ok" | "offline" | "lost" };
    const post = jest.fn(async (list: JournalEntry[]) => {
      if (net.mode === "offline") return offline();
      for (const x of list) server.set(x.id, x);
      if (net.mode === "lost") return offline(); // stored, but the answer never came
      return { saved: list.map((x) => x.id) };
    });
    const who = { id: owner as string | null };
    const j = createJournal({ store, post, owner: () => who.id, schedule: () => undefined });
    return { j, server, net, post, who, store };
  };
  const idle = async (j: ReturnType<typeof createJournal>) => {
    await new Promise((r) => setTimeout(r, 5));
    await j.flush();
  };

  it("written offline, the app killed, online later: each entry arrives once", async () => {
    const a = make();
    a.net.mode = "offline";
    await a.j.add(e("1"));
    await a.j.add(e("2"));
    await idle(a.j);
    const b = make(a.store); // the app opened again
    await b.j.flush();
    expect([...b.server.keys()]).toEqual(["1", "2"]);
    expect(a.store.dump()).toEqual({});
    await b.j.flush();
    expect(b.post).toHaveBeenCalledTimes(1);
  });

  it("the server stored it but the answer was lost: sent again with the same id", async () => {
    const a = make();
    a.net.mode = "lost";
    await a.j.add(e("1"));
    await idle(a.j);
    expect(a.j.state.get().entries).toHaveLength(1);
    a.net.mode = "ok";
    await a.j.flush();
    expect(a.server.size).toBe(1);
    expect(a.j.state.get().entries).toEqual([]);
  });

  it("entries added while others are being sent are kept and sent", async () => {
    const a = make();
    await Promise.all(["1", "2", "3", "4"].map((id) => a.j.add(e(id))));
    await idle(a.j);
    await idle(a.j);
    expect([...a.server.keys()].sort()).toEqual(["1", "2", "3", "4"]);
  });

  it("another student on the same phone neither sees nor sends them", async () => {
    const a = make();
    a.net.mode = "offline";
    await a.j.add(e("1"));
    await idle(a.j);
    const b = make(a.store, "u2");
    await b.j.flush();
    expect(b.server.size).toBe(0);
    expect(b.j.state.get().entries).toEqual([]);
    const c = make(a.store, "u1");
    await c.j.flush();
    expect(c.server.size).toBe(1);
  });

  it("shows an entry once when it is both waiting and stored", () => {
    expect(allEntries([e("1"), e("2")], [e("1")]).map((x) => [x.id, x.waiting])).toEqual([["2", true], ["1", false]]);
  });
});

describe("the screen", () => {
  beforeAll(async () => {
    await session.boot();
    await session.signIn("ananya@example.com", "pw");
    await session.choosePin("2580");
  });
  beforeEach(async () => {
    mock.reset();
    await clearAccountKeys();
    (useLocalSearchParams as jest.Mock).mockReturnValue({});
  });
  afterEach(() => jest.restoreAllMocks());

  it("shows what was written on the website, and saves offline until it can be sent", async () => {
    await api.post("/journal", { entries: [e("web", "From the website")] });
    await render(<JournalScreen />);
    await screen.findByText("From the website");
    const real = api.post.bind(api);
    const post = jest.spyOn(api, "post").mockImplementation(((p: string, ...rest: never[]) => (p === "/journal" ? offline() : real(p, ...rest))) as never);
    await fireEvent.changeText(screen.getByTestId("journal-text"), "Secret words from the ward");
    await fireEvent.press(screen.getByTestId("journal-save"));
    await screen.findByText("Kept on this phone, not sent yet");
    expect(screen.getByTestId("journal-text").props.value).toBe("");
    // Never in the last-action note the crash page shows.
    expect(JSON.stringify(crumb.current())).not.toContain("Secret");
    post.mockRestore();
    await act(async () => void (await flushJournal()));
    await waitFor(() => expect(screen.queryByText("Kept on this phone, not sent yet")).toBeNull());
    // The list is read again from the server after the sending: on a busy machine that takes a moment.
    expect(await screen.findAllByText("Secret words from the ward")).toHaveLength(1);
    expect((await AsyncStorage.getAllKeys()).filter((k) => k.startsWith("vibha.journal."))).toEqual([]);
  });

  it("words half written come back after the app is closed", async () => {
    await render(<JournalScreen />);
    await fireEvent.changeText(await screen.findByTestId("journal-text"), "Half a thou");
    await cleanup();
    await act(async () => void (await new Promise((r) => setTimeout(r, 20))));
    await render(<JournalScreen />);
    await waitFor(() => expect(screen.getByTestId("journal-text").props.value).toBe("Half a thou"));
  });

  it("shows only where the website shows it", () => {
    const a = { lecturesOnly: false, flags: { journal: "unlocked" }, blocks: [] } as unknown as Access;
    expect(journalOpen(a)).toBe(true);
    for (const off of [undefined, { ...a, lecturesOnly: true }, { ...a, flags: {} }, { ...a, blocks: ["journal"] }]) expect(journalOpen(off as Access)).toBe(false);
    expect(pathFromLink("/reflect")).toBe("/journal");
  });
});
