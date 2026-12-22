import { describe, expect, it } from "vitest";
import { SEED_MSE_STIMULI } from "./mse";
import {
  buildMseAttemptPayload,
  scoreMseLevel1Attempt,
  scoreMseLevel2Attempt,
  scoreMseAttemptServer,
} from "./mse-attempt";

describe("buildMseAttemptPayload", () => {
  const started = new Date("2026-08-13T10:00:00Z");
  const completed = new Date("2026-08-13T10:05:00Z");

  it("carries the stimulus slug, level, and timestamps", () => {
    const stimulus = SEED_MSE_STIMULI[0];
    const payload = buildMseAttemptPayload(stimulus, "2", { domain: "perception" }, started, completed);
    expect(payload.stimulus_id).toBe(stimulus.id);
    expect(payload.level).toBe("2");
    expect(payload.domain).toBe("perception");
    expect(payload.started_at).toBe(started.toISOString());
    expect(payload.completed_at).toBe(completed.toISOString());
  });

  it("attaches score and per-level detail fields", () => {
    const payload = buildMseAttemptPayload(
      SEED_MSE_STIMULI[0],
      "1",
      { score: 0.75, labels: ["depressed"], observations: 14 },
      started,
      completed,
    );
    expect(payload.score).toBe(0.75);
    expect(payload.labels).toEqual(["depressed"]);
    expect(payload.observations).toBe(14);
  });

  it("Level 5 (session-based) sends null stimulus_id plus source_session_id", () => {
    const sessionId = "11111111-2222-3333-8888-555555555555";
    const payload = buildMseAttemptPayload(
      null,
      "5",
      { score: 0.4, source_session_id: sessionId },
      started,
      completed,
    );
    expect(payload.stimulus_id).toBeNull();
    expect(payload.source_session_id).toBe(sessionId);
    expect(payload.level).toBe("5");
  });
});

describe("scoreMseLevel1Attempt", () => {
  it("clean describe-don't-diagnose attempt scores 1", () => {
    expect(scoreMseLevel1Attempt(20, [], 100)).toBe(1);
  });

  it("fewer observation words (and fewer words) reduces the score", () => {
    expect(scoreMseLevel1Attempt(5, [], 40)).toBeLessThan(1);
    expect(scoreMseLevel1Attempt(5, [], 40)).toBeGreaterThan(0);
  });

  it("each smuggled diagnostic label costs 0.25", () => {
    const clean = scoreMseLevel1Attempt(20, [], 100);
    const labelled = scoreMseLevel1Attempt(20, ["depressed"], 100);
    expect(labelled).toBeCloseTo(clean - 0.25);
  });

  it("never returns below zero", () => {
    expect(scoreMseLevel1Attempt(0, ["depressed", "anxious", "manic", "psychotic", "ptsd"], 0)).toBe(0);
  });
});

describe("scoreMseLevel2Attempt", () => {
  it("perfect match on expert + amber tags scores 1", () => {
    expect(scoreMseLevel2Attempt(["hallucinations", "auditory hallucination"], ["hallucinations"], ["auditory hallucination"])).toBe(1);
  });

  it("missing the expert tag drops the score", () => {
    const perfect = scoreMseLevel2Attempt(["hallucinations", "auditory hallucination"], ["hallucinations"], ["auditory hallucination"]);
    const missed = scoreMseLevel2Attempt(["auditory hallucination"], ["hallucinations"], ["auditory hallucination"]);
    // A fair word alone earns half of the one expert word.
    expect(missed).toBe(0.5);
    expect(missed).toBeLessThan(perfect);
  });

  it("empty attempt scores 0", () => {
    expect(scoreMseLevel2Attempt([], ["delusions"], [])).toBe(0);
  });

  it("no expert tags (uncoded stimulus) returns 0 rather than dividing by zero", () => {
    expect(scoreMseLevel2Attempt(["whatever"], [], [])).toBe(0);
  });
});

describe("scoreMseAttemptServer", () => {
  it("Level 1 scores from observations and labels, with empty expert/amber", () => {
    const r = scoreMseAttemptServer("1", null, { observations: 20, labels: [], wordCount: 100 });
    expect(r.expert).toEqual([]);
    expect(r.amber).toEqual([]);
    expect(r.score).toBe(1);
  });

  it("Level 1 from an app build that sends no word count keeps the score it worked out", () => {
    expect(scoreMseAttemptServer("1", null, { observations: 5, labels: [] }, 1).score).toBe(1);
    expect(scoreMseAttemptServer("1", null, { observations: 10, labels: [] }).score).toBe(0.5);
    // With a word count the server works it out itself, whatever was sent.
    expect(scoreMseAttemptServer("1", null, { observations: 0, labels: [], wordCount: 20 }, 1).score).toBe(0.2);
  });

  it("Level 2 returns the stimulus's authoritative expert/amber, not the browser's", () => {
    const r = scoreMseAttemptServer(
      "2",
      { expertTags: ["hallucinations"], amberTags: ["auditory hallucination"] },
      { picked: ["hallucinations", "auditory hallucination"] },
    );
    expect(r.expert).toEqual(["hallucinations"]);
    expect(r.amber).toEqual(["auditory hallucination"]);
    expect(r.score).toBe(1);
  });

  it("Level 2 re-scores from picked, ignoring the browser score", () => {
    const r = scoreMseAttemptServer(
      "2",
      { expertTags: ["hallucinations"], amberTags: ["auditory hallucination"] },
      { picked: ["auditory hallucination"] },
      1, // browser claimed a perfect score; ignored
    );
    expect(r.score).toBeCloseTo(1 / 3, 2);
  });

  it("Level 4 scores the per-domain fields against the expert code", () => {
    const expert: Record<string, string[]> = {
      appearance: ["unkempt"], behavior: [], speech: [], mood: ["euthymic"],
      affect: [], thought_process: [], thought_content: [], perception: [],
      cognition: [], insight: [], judgment: [],
    };
    // appearance green (1), mood red (0), the 9 empty-expert domains amber (0.5 each).
    const r = scoreMseAttemptServer(
      "4",
      { expert, amber: {} },
      { fields: { appearance: ["unkempt"], mood: [] } },
      1, // browser score ignored when fields are present
    );
    expect(r.score).toBeCloseTo((1 + 9 * 0.5) / 11, 2);
    expect(r.expert).toEqual([]);
    expect(r.amber).toEqual([]);
  });

  it("Level 4 without fields falls back to the caller's score (older clients)", () => {
    const r = scoreMseAttemptServer("4", { expert: {}, amber: {} }, { labels: ["appearance"] }, 0.6);
    expect(r.score).toBe(0.6);
  });

  it("Level 5 keeps the caller's score unchanged (no stimulus to score against)", () => {
    const r = scoreMseAttemptServer("5", null, {}, 0.4);
    expect(r.score).toBe(0.4);
    expect(r.expert).toEqual([]);
    expect(r.amber).toEqual([]);
  });
});
