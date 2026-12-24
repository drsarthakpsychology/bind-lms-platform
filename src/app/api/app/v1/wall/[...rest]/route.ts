import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";

export const runtime = "nodejs";

/** Posts, replies, reactions and reports from installed apps: the class wall has closed. */
export const POST = appRoute<{ rest: string[] }>({ auth: "bearer" }, async (): Promise<never> => {
  throw new ApiFail("unavailable", "The class wall has closed. Ask in Doubts instead.");
});
