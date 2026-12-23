import { describe, expect, it } from "vitest";
import { byImportance, emailRank, repeatedWaiting } from "./rank";

const row = (id: string, template_id: string, subject: string, created_at = "2026-12-22T00:00:00Z", body_text = "hi", recipient = "a@x.co") => ({ id, template_id, subject, created_at, body_text, recipient });

describe("which waiting email goes first", () => {
  it("login, then schedule and day changes, then messages, certificates, the rest", () => {
    const rows = [row("n", "nudge", "Come back"), row("c", "certificate", "Your certificate"), row("m", "notification", "Welcome note"), row("s", "notification", "Your OPD schedule is ready"), row("o", "opd-change:c1:1", "x"), row("l", "credential", "Set up your VIBHA account", "2026-12-23T00:00:00Z")];
    expect(byImportance(rows).map((r) => r.id)).toEqual(["l", "o", "s", "m", "c", "n"]);
  });
  it("oldest first within the same importance", () => {
    expect(byImportance([row("b", "notification", "OPD", "2026-12-22T02:00:00Z"), row("a", "notification", "OPD", "2026-12-22T01:00:00Z")]).map((r) => r.id)).toEqual(["a", "b"]);
  });
  it("knows the day change words", () => {
    expect(emailRank("notification", "New session: DAY 5")).toBe(1);
    expect(emailRank("notification", "OPD change approved")).toBe(1);
    expect(emailRank("form:1", "Your class")).toBe(4);
  });
});

describe("the same email waiting twice", () => {
  it("keeps only the newest copy, links aside", () => {
    const rows = [row("1", "notification", "OPD", "2026-12-22T01:00:00Z", "See it https://x/notifications/1"), row("2", "notification", "OPD", "2026-12-22T02:00:00Z", "See it https://x/notifications/2")];
    expect([...repeatedWaiting(rows)]).toEqual(["1"]);
  });
  const N = (id: string, at: string, body: string, template = "notification", html?: string) => ({ ...row(id, template, "Join the class", at, body), html });
  it("another link is another email: the corrected one is never lost", () => {
    expect(repeatedWaiting([N("wrong", "1", "Join https://zoom.us/j/1"), N("right", "2", "Join https://zoom.us/j/2")]).size).toBe(0);
  });
  it("sees a link that is only in the designed copy", () => {
    expect(repeatedWaiting([N("wrong", "1", "Join here", "notification", '<a href="https://a.co/1">Join</a>'), N("right", "2", "Join here", "notification", '<a href="https://a.co/2">Join</a>')]).size).toBe(0);
  });
  it("for one named thing the newer one replaces the older, link and all", () => {
    expect([...repeatedWaiting([N("wrong", "1", "Fill it https://x/f/1", "form:9"), N("right", "2", "Fill it https://x/f/2", "form:9")])]).toEqual(["wrong"]);
    expect(repeatedWaiting([N("a", "1", "Fill it https://x/f/1", "form:9"), N("b", "2", "Fill it https://x/f/2", "form:8")]).size).toBe(0);
  });
  it("two different days under one subject are two emails", () => {
    expect(repeatedWaiting([row("1", "notification", "OPD change approved", "a", "Now 24 Dec"), row("2", "notification", "OPD change approved", "b", "Now 26 Dec")]).size).toBe(0);
  });
});
