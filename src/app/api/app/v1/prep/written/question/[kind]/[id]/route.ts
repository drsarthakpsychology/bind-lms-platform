import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { cleanItemId, isKind } from "@/lib/prep/written";
import { answerSections, minutesFor, writtenItem } from "@/lib/prep/written-items";
import { loadTries, myReviews, photoUrls } from "@/lib/prep/written-server";

export const runtime = "nodejs";

/** GET /api/app/v1/prep/written/question/:kind/:id: the question, our answer in parts, and the student's tries with the teacher's marks. */
export const GET = appRoute<{ kind: string; id: string }>({ auth: "bearer", gates: { path: "/prep", flag: "learn" } }, async ({ user, params }) => {
  const id = cleanItemId(params.id);
  const item = isKind(params.kind) && id ? writtenItem(params.kind, id) : null;
  if (!item) throw new ApiFail("not_found");
  const me = user.profile.id;
  const [tries, reviews] = await Promise.all([loadTries(me, item.kind, item.id), myReviews(me, item.kind, item.id)]);
  return { v: 1, item, minutes: minutesFor(item), sections: answerSections(item.kind, item.id).map(({ heading, blocks, covers }) => ({ heading, blocks, covers })), tries, reviews, photoUrls: await photoUrls(me, tries.flatMap((t) => t.photos?.v ?? [])) };
});
