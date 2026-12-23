import type { Metadata } from "next";
import { requireFeature } from "@/lib/flags";
import { AnswersPage } from "../written/answers-page";

export const metadata: Metadata = { title: "Short answers" };

/** /prep/short[?subject=]: pick a subject, topic and kind (one line, 3 to 5 lines, 5 key points), and one question opens. Under it: answers to go on with, weak ones due again, and your answers. */
export default async function ShortHomePage({ searchParams }: { searchParams: Promise<{ subject?: string | string[] }> }) {
  await requireFeature("learn");
  const s = (await searchParams).subject;
  return <AnswersPage kind="short" subject={typeof s === "string" ? s : undefined} />;
}
