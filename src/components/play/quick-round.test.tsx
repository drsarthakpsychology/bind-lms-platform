// @vitest-environment jsdom
import * as React from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/** One round on the screen: it opens on a question, a tap answers, a wrong pick is explained, and the next round is one press away. */

vi.mock("@/components/reactions/store", () => ({ showFor: vi.fn(), showEndReaction: vi.fn(), showReaction: vi.fn(), lastShownAt: () => 0, dismissReaction: vi.fn(), subscribeShown: () => () => {}, getShown: () => null, getShownServer: () => null }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn(), push: vi.fn(), back: vi.fn() }), usePathname: () => "/", useSearchParams: () => new URLSearchParams() }));
vi.mock("@/lib/learn/credit-play", () => ({ creditServerPlay: vi.fn() }));

import type { AnswerQuiz, QuizDeal } from "@/lib/quick/types";
import { QuickRound } from "./quick-round";

const q = (n: number) => ({ n, topic: "Medicines", prompt: `Question ${n + 1}?`, options: [`Right ${n}`, `Wrong ${n}`] });
const first: QuizDeal = { ok: true, token: "t0", total: 2, topic: "all", question: q(0) };
const answer: AnswerQuiz = async ({ n, pick }) => {
  const reveal = { picked: pick, correct: pick === 0, answer: 0, why: `Because ${n}.`, ...(pick === 0 ? {} : { whyNot: "That one is for sleep." }) };
  if (n === 0) return { ok: true, token: "t1", reveal, next: q(1) };
  return { ok: true, token: "t2", reveal, next: null, end: { right: 1, total: 2, xp: 10, missed: [{ prompt: "Question 1?", answer: "Right 0" }] } };
};
const tap = (name: string | RegExp) => act(async () => void fireEvent.click(screen.getByRole("button", { name })));

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe("a round on the screen", () => {
  it("opens on a question; a wrong pick says why, then the right answer and its why", async () => {
    const deal = vi.fn(async (): Promise<QuizDeal> => first);
    render(<QuickRound mode="quiz" first={first} deal={deal} answer={answer} />);
    expect(screen.getByRole("heading", { name: "Question 1?" })).toBeTruthy();
    expect(screen.queryByText("Because 0.")).toBeNull();
    expect(deal).not.toHaveBeenCalled();
    await tap(/Wrong 0/);
    expect(screen.getByText("Not quite")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Ask a doubt" })).toBeTruthy();
    expect(screen.getByText("That one is for sleep.")).toBeTruthy();
    expect(screen.getByText("Because 0.")).toBeTruthy();
    await tap(/^Next/);
    expect(screen.getByRole("heading", { name: "Question 2?" })).toBeTruthy();
  });

  it("ends with the score, what to read again, and a next round that is already here", async () => {
    const deal = vi.fn(async (): Promise<QuizDeal> => first);
    render(<QuickRound mode="quiz" first={first} deal={deal} answer={answer} />);
    await tap(/Wrong 0/);
    await tap(/^Next/);
    await tap(/Right 1/);
    // Asked for as the round ends, so the press does not wait.
    expect(deal).toHaveBeenCalledTimes(1);
    await tap(/See how you did/);
    expect(screen.getByRole("heading", { name: /1 of 2 right/ })).toBeTruthy();
    expect(screen.getByText("Right 0")).toBeTruthy();
    await tap(/Next round/);
    expect(deal).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("heading", { name: "Question 1?" })).toBeTruthy();
  });

  it("a lost connection is not a wrong answer", async () => {
    render(<QuickRound mode="quiz" first={first} deal={async () => first} answer={async () => Promise.reject(new Error("offline"))} />);
    await tap(/Right 0/);
    expect(screen.getByRole("alert").textContent).toMatch(/Tap your answer again/);
    expect(screen.queryByText("Not quite")).toBeNull();
    expect(screen.getByRole("button", { name: /Right 0/ })).not.toBeDisabled();
  });

  it("Revise today with nothing due says so and offers weak topics", async () => {
    const deal = vi.fn(async (): Promise<QuizDeal> => first);
    render(<QuickRound mode="revise" first={{ ok: true, empty: true }} deal={deal} answer={answer} after={<p>Also due</p>} />);
    expect(screen.getByText("Nothing is due today")).toBeTruthy();
    expect(screen.getByText("Also due")).toBeTruthy();
    await tap(/Practise my weak topics/);
    expect(deal).toHaveBeenCalledWith({ mode: "revise", topic: "all", more: true });
  });
});
