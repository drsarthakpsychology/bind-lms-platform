import type { Me } from "@/api/contract";
import { newWriteKey } from "@/api/client";
import { messageOf } from "@/api/errors";
import { queryClient } from "@/api/queries";
import { api, session } from "@/auth";
import { toast } from "@/lib/toast";

/**
 * The page about the student's own number, without a look: today's screen
 * (src/screens/number/step.tsx) and the new one (src/next/gates/number.tsx)
 * say and do the same. The website's page: src/components/profile-number.
 */
export const NUMBER_WORDS = {
  title: { missing: "Add your mobile number", told: "Is this still your number?" },
  team: "Your OPD team and your team lead can see your number, so that you can reach each other.",
  noTeam: "So that Kavya and the VIBHA team can reach you. Other students do not see it.",
  label: "Mobile number with WhatsApp",
  help: "Outside India? Begin with + and the country code.",
  ask: "Is there a reason why your team should not have it?",
  tell: "Tell Kavya",
  why: "Why should your team not have it?",
  who: "Only Kavya and the VIBHA team read this. Your number is hidden from your team at once.",
  send: "Hide it and go on",
  sent: "Sent. Your team does not see your number.",
} as const;

/** Who sees my number, under it in Settings. */
export const WHO_SEES = "Your OPD team, your team lead and the VIBHA team can see it. Nobody else.";
export const WHO_SEES_NO_TEAM = "Only the VIBHA team can see it.";

export const teamSees = (me: Me): boolean => me.scope !== "lectures_only" && !me.numberAsk?.hidden;

/** The server's answer is the account as it is now, so the page goes at once. */
async function post(path: string, body: Record<string, unknown>): Promise<string | null> {
  try {
    const next = await api.post<Me>(path, body);
    const me = session.store.get().me;
    if (me) session.store.set({ me: { ...me, mobileNumber: next.mobileNumber ?? me.mobileNumber, numberAsk: next.numberAsk ?? null } });
    void session.refreshMe().then(() => queryClient.invalidateQueries());
    return null;
  } catch (e) {
    return messageOf(e);
  }
}
/** Continue: keeps the number and, when the page said that the team sees it (`team`), that they read so. Answers what is wrong, or null. */
export const continueWithNumber = (number: string, team: boolean): Promise<string | null> => post("/me/number", { number: number.trim(), team });

/** The same for every try of one message, so a lost answer never sends it twice. */
export const messageKey = (): string => newWriteKey();
/** A reason instead of Continue: hidden from the team at once, Kavya decides later, and they go on. */
export async function tellKavya(number: string, reason: string, clientId: string): Promise<string | null> {
  const e = await post("/me/number/reason", { number: number.trim(), reason: reason.trim(), clientId });
  if (!e) toast.show(NUMBER_WORDS.sent);
  return e;
}
