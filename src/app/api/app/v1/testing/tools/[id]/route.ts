import { appRoute } from "@/lib/app-api/route";
import { TESTING_APP_GATE, testingTool, type TestingTool } from "@/lib/app-api/testing";

export const runtime = "nodejs";

/** GET /api/app/v1/testing/tools/:id: one tool's script, check questions and filled forms (no keys), and this student's first results. */
export const GET = appRoute<{ id: string }>({ auth: "bearer", gates: [TESTING_APP_GATE] }, async ({ user, params }): Promise<TestingTool> => testingTool(user.profile.id, String(params.id ?? "")));
