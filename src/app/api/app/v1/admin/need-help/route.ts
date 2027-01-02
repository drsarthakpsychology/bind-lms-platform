import { loadNeedHelp } from "@/lib/people/need-help-data";
import { appRoute } from "@/lib/app-api/route";
import type { AdminNeedHelp } from "@/lib/app-api/contract-practise-admin";

export const runtime = "nodejs";

/** Build 442 reads the words in `messaged` as a date, and its Students page stops. It gets the list without them. */
const NO_WORDS = "442";

/** GET /api/app/v1/admin/need-help: the website's "Students who need help" list. */
export const GET = appRoute({ auth: "admin" }, async ({ req }): Promise<AdminNeedHelp> => {
  const list = await loadNeedHelp();
  if (req.headers.get("x-app-build") !== NO_WORDS) return list;
  return { ...list, students: list.students.map((s) => ({ ...s, messaged: undefined })) };
});
