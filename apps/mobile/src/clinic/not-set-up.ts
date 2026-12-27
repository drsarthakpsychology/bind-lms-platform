import { ApiFailure } from "@/api/errors";

/** The server has the clinic routes but not its tables yet (503 `unavailable` until the setup runs). */
export const notSetUp = (e: unknown) => e instanceof ApiFailure && e.code === "unavailable";
