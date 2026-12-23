import { medicineClass } from "@/lib/app-api/library";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import type { MedicineClassPage } from "@/lib/app-api/contract-practise-admin";

export const runtime = "nodejs";

/** GET /api/app/v1/library/medicines/classes/:classId : one family of medicines, as the website shows it. */
export const GET = appRoute<{ classId: string }>({ auth: "bearer", gates: { path: "/practice/medicines" } }, async ({ params }): Promise<MedicineClassPage> => {
  const page = medicineClass(params.classId);
  if (!page) throw new ApiFail("not_found");
  return page;
});
