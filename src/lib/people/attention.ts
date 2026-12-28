import { validNumber } from "@/lib/profile-number/rules";
import type { AccountStatus } from "./account-status";
import type { Presence } from "./presence";

/**
 * "Needs attention" flags on a student: the short list of things an admin
 * can act on. Pure, so it is tested. Shown as small chips on the student
 * list and profile, and counted on Home.
 */
export type AttentionFlag = "login" | "no-mobile" | "quiet" | "never-seen" | "behind" | "email-failing" | "no-details";

export const FLAG_LABEL: Record<AttentionFlag, string> = {
  login: "Login needs a hand",
  "no-mobile": "No mobile",
  quiet: "Not opened for 7 days",
  "never-seen": "Never opened",
  behind: "Behind on lectures",
  "email-failing": "Emails failing",
  "no-details": "Details form not filled",
};

/**
 * The flags about a student's login and details: the admin's own chores, fixed
 * on the student's page. Who is quiet or behind is another question, answered
 * by "Students who need help" (/admin/pulse), so those are never counted here.
 */
const DETAIL_FLAGS: ReadonlySet<AttentionFlag> = new Set(["login", "no-mobile", "email-failing", "no-details"]);
export const hasDetailsToFix = (flags: readonly AttentionFlag[]): boolean => flags.some((f) => DETAIL_FLAGS.has(f));

export type AttentionInput = {
  account: AccountStatus;
  needsAction: boolean;
  mobile: string | null;
  /** Never opened the app at all. */
  presence: Presence;
  /** Not opened for 7 days by the one rule (need-help.ts quietTag): a new account has a week first. */
  notOpened: boolean;
  lecturesDone: number;
  lecturesAvailable: number;
  emailFailing: boolean;
  detailsDone: boolean;
  /** Added ahead: their first day is still to come, so nothing they have not done yet is a worry. */
  joinsOn?: string | null;
};

/** Behind = has lectures to watch and has finished less than half of them. */
export function isBehind(done: number, available: number): boolean {
  return available >= 2 && done < Math.ceil(available / 2);
}

export function attentionFlags(i: AttentionInput): AttentionFlag[] {
  const out: AttentionFlag[] = [];
  const locked = i.account === "locked" || i.account === "expired";
  if (i.needsAction) out.push("login");
  if (i.emailFailing) out.push("email-failing");
  if (!locked && !i.joinsOn && i.account === "active") {
    if (i.notOpened) out.push("quiet");
    if (isBehind(i.lecturesDone, i.lecturesAvailable)) out.push("behind");
    if (!i.detailsDone) out.push("no-details");
  }
  if (!locked && !i.joinsOn && i.account !== "active" && i.presence === "never" && i.notOpened && !i.needsAction) out.push("never-seen");
  if (!validNumber(i.mobile)) out.push("no-mobile");
  return out;
}
