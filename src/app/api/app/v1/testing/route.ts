import { appRoute } from "@/lib/app-api/route";
import { TESTING_APP_GATE, testingHome, type TestingHome } from "@/lib/app-api/testing";

export const runtime = "nodejs";

/** GET /api/app/v1/testing: the Testing Lab's tools (no keys) and where this student stands on each. Behind the testing_lab switch. */
export const GET = appRoute({ auth: "bearer", gates: [TESTING_APP_GATE] }, async ({ user }): Promise<TestingHome> => testingHome(user.profile.id));
