import { pageResponse } from "@/lib/front/pages";

/** The public page /questions: plain HTML, made once and again at most every ten minutes. */
export const dynamic = "force-static";
export const revalidate = 600;

export const GET = () => pageResponse("/questions");
