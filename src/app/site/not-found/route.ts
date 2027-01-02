import { notFoundResponse } from "@/lib/front/not-found";

/** Every address that is no page ends here (the fallback in next.config.ts), with the answer 404. */
export const dynamic = "force-static";
export const revalidate = 600;
export const GET = () => notFoundResponse();
