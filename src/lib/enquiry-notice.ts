import "server-only";
import { after } from "next/server";
import { pushNewEnquiry } from "@/lib/app-api/admin-push";
import { appUrl } from "@/lib/app-url";
import { PREVIEW_GATE, sendResendEmail } from "@/lib/auth/roster";
import { LEGAL } from "@/lib/legal-constants";
import { phoneOnly } from "@/lib/people/phone-only";
import { rateLimitResult } from "@/lib/rate-limit";

/** Tells the team about one request: a phone notice and an email to the school's own address. Never to the visitor. */
export type Asked = { name: string; email: string; phone: string | null; how?: "person" | "online"; again?: boolean; suspicious?: boolean; at: number };

const HOUR = 3_600_000;
const inIndia = new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

/** After the answer has gone out, so the visitor never waits for it and the server does not stop before it is done. */
export function tellTeam(asked: Asked): void {
  const run = async () => {
    // One that may be a robot does not ring the phone: the email says so instead.
    await Promise.all([asked.suspicious ? undefined : pushNewEnquiry(asked), mailTeam(asked).catch((e: unknown) => failed(e instanceof Error ? e.message : String(e)))]);
  };
  try {
    after(run);
  } catch {
    // Outside a request (scripts, tests).
    void run();
  }
}

const failed = (why: string) => console.error("[enquiry] email to the team not sent:", why);

/**
 * At most 30 of these an hour and 100 a day, and 5 an hour of those that may be
 * robots, so that nobody can fill the inbox or use up the day's emails. Past
 * that, one email an hour says that more are waiting. A counter that does not
 * answer stops nothing: one email too many is better than a missed person.
 */
async function mailTeam(a: Asked): Promise<void> {
  const list = `${appUrl()}/admin/enquiries`;
  const over = async (key: string, limit: number, ms: number) => (await rateLimitResult(key, limit, ms)) === "limited";
  const full = a.suspicious ? await over("team-mail:suspicious", 5, HOUR) : (await over("team-mail:hour", 30, HOUR)) || (await over("team-mail:day", 100, 24 * HOUR));
  if (full) {
    if (await over("team-mail:more", 1, HOUR)) return;
    return send("More requests are waiting", `Many people asked in a short time, so not every request gets its own email.\n\nSee them all in Admissions:\n${list}`);
  }
  const subject = `${a.suspicious ? "May be a robot: " : ""}${a.again ? "Asked again" : "New request"}: ${a.name}`;
  const lines = [
    `Name: ${a.name}`,
    `Phone: ${a.phone || "not given"}`,
    phoneOnly(a.email) ? null : `Email: ${a.email}`,
    a.how ? `Wants to join: ${a.how === "online" ? "online" : "in person"}` : null,
    `Time in India: ${inIndia.format(a.at)}`,
    a.again ? "This number asked before." : null,
    a.suspicious ? "A hidden box in the form was filled. It may be a robot, but it can be a real person." : null,
  ].filter((x) => x !== null);
  return send(subject, `${lines.join("\n")}\n\nOpen it in Admissions:\n${list}`);
}

async function send(subject: string, text: string): Promise<void> {
  const r = await sendResendEmail(LEGAL.contactEmail, subject, text);
  if (!r.ok && r.error !== PREVIEW_GATE) failed(r.error ?? "no reason given");
}
