import type { Metadata } from "next";
import { requireFeature } from "@/lib/flags";
import { AnswersPage } from "../written/answers-page";

export const metadata: Metadata = { title: "Long answers" };

/** /prep/long[?subject=]: pick a subject, topic and length, and one question opens. Under it: answers to go on with, weak ones due again, and your answers. */
export default async function LongHomePage({ searchParams }: { searchParams: Promise<{ subject?: string | string[] }> }) {
  await requireFeature("learn");
  const s = (await searchParams).subject;
  return <AnswersPage kind="long" subject={typeof s === "string" ? s : undefined} />;
}
