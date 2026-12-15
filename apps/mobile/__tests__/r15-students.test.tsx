import { fireEvent, screen } from "@testing-library/react-native";
import * as React from "react";
import { Pressable, Text } from "react-native";

import * as L from "@/api/adapt-learn";
import type { Conduct } from "@/api/contract";
import { clearDraft, DRAFT_PREFIX, loadDraft, saveDraft, setDraftStoreForTest } from "@/lib/drafts";
import { memoryStore } from "@/lib/storage";
import { ACCOUNT_PREFIXES } from "@/lib/sign-out-clean";
import { newClientId } from "@/screens/doubts/ask";
import { useConductGate } from "@/screens/wall/conduct";
import { flipReaction } from "@/screens/wall/wall";
import { render } from "./utils";

const RULES: Conduct = { accepted: false, title: "Before you post", rules: ["Be kind and respectful to everyone.", "No ads, selling or spam."], link: "/policies/code-of-conduct" };

describe("typed work kept on the phone", () => {
  it("keeps a draft, gives it back, and forgets it once sent or emptied", async () => {
    const store = memoryStore();
    setDraftStoreForTest(store);
    await saveDraft("ask-doubt", { title: "Why does lithium need levels?", body: "" });
    expect(await loadDraft("ask-doubt")).toEqual({ title: "Why does lithium need levels?", body: "" });
    await saveDraft("ask-doubt", { title: "", body: "" });
    expect(await loadDraft("ask-doubt")).toBeNull();
    await saveDraft("task:a1", { text: "My answer" });
    await clearDraft("task:a1");
    expect(store.dump()).toEqual({});
  });

  it("is cleared when the account signs out", () => {
    expect(ACCOUNT_PREFIXES).toContain(DRAFT_PREFIX);
  });
});

describe("posting rules", () => {
  it("reads the rules from the server, and nothing from an older one", () => {
    expect(L.conductView(undefined)).toBeUndefined();
    expect(L.conductView({ accepted: true, rules: [] })).toBeUndefined();
    expect(L.conductView({ ...RULES, accepted: true })).toEqual({ ...RULES, accepted: true });
    expect(L.doubtListView({ items: [], conduct: RULES }).conduct).toEqual(RULES);
    expect(L.doubtListView({ items: [] }).conduct).toBeUndefined();
    expect(L.wallFeedView({ posts: [], conduct: RULES }).conduct).toEqual(RULES);
  });

  it("a reaction keeps the rules in the cached wall", () => {
    const feed = { posts: [{ id: "p1", content: "Hi", isAnonymous: false, isFaculty: false, createdAt: "2026-12-15T00:00:00Z", reactions: {}, mine: [], isPinned: false, replies: [] }], conduct: RULES };
    expect(flipReaction(feed, { postId: "p1" }, "heart").conduct).toEqual(RULES);
  });

  function Harness({ conduct, onGo }: { conduct?: Conduct; onGo: (agreed: boolean) => void }) {
    const gate = useConductGate(conduct);
    return (
      <>
        <Pressable testID="post" onPress={() => gate.check(onGo)}>
          <Text>Post</Text>
        </Pressable>
        {gate.sheet}
      </>
    );
  }

  it("shows the rules before posting until agreed; I agree posts with the agreement, Not now posts nothing", async () => {
    const go = jest.fn();
    await render(<Harness conduct={RULES} onGo={go} />);
    await fireEvent.press(screen.getByTestId("post"));
    expect(go).not.toHaveBeenCalled();
    expect(screen.getByText("1. Be kind and respectful to everyone.")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("conduct-not-now"));
    expect(go).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByTestId("post"));
    await fireEvent.press(screen.getByTestId("conduct-agree"));
    expect(go).toHaveBeenCalledWith(true);
  });

  it("posts straight away once agreed, or when the server sends no rules", async () => {
    const go = jest.fn();
    const v = await render(<Harness conduct={{ ...RULES, accepted: true }} onGo={go} />);
    await fireEvent.press(screen.getByTestId("post"));
    expect(go).toHaveBeenLastCalledWith(false);
    await v.rerender(<Harness onGo={go} />);
    await fireEvent.press(screen.getByTestId("post"));
    expect(go).toHaveBeenCalledTimes(2);
    expect(screen.queryByTestId("conduct-agree")).toBeNull();
  });
});

describe("a doubt sent twice", () => {
  it("has one id per doubt that the server accepts", () => {
    const a = newClientId();
    expect(a).toMatch(/^[A-Za-z0-9_.:-]{8,100}$/);
    expect(newClientId()).not.toBe(a);
  });
});
