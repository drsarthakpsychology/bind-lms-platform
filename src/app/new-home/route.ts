import { homeResponse } from "@/lib/front/render";

/**
 * The new homepage. Until the switch in src/lib/front/live.ts it can only be
 * seen here, unlinked and hidden from search engines; afterwards next.config.ts
 * serves it at "/".
 */
export const dynamic = "force-static";
/** Made again at most every ten minutes, and at once when a fact is saved. */
export const revalidate = 600;

export const GET = () => homeResponse();
