import { z } from "zod";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { askForLink, cleanAddress } from "@/lib/auth/forgot";

export const runtime = "nodejs";
/** The email goes out after the answer: time enough for a slow provider. */
export const maxDuration = 60;

const schema = z.object({ email: z.string().max(300) });

/** POST /api/app/v1/auth/forgot: a new password link by email. Answers the same for every address (src/lib/auth/forgot.ts). */
export const POST = appRoute({ auth: "public" }, async ({ body, ip }) => {
  const email = cleanAddress((await body(schema, 4096)).email);
  if (!email) throw new ApiFail("bad_request", "Type your full email address.", { fields: ["email"] });
  const answer = await askForLink(email, ip);
  if (answer === "limited") throw new ApiFail("rate_limited");
  return answer;
});
