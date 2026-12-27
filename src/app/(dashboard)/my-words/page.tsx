import type { Metadata } from "next";

import { EmptyLine, PageFrame } from "@/components/ds";
import { answerMyWordsAction, loadMyWords, myWordsAskedAction, saveMyWordsAction, takeBackMyWordsAction } from "@/lib/site-facts/actions";
import { MyWords } from "./my-words";

export const metadata: Metadata = { title: "My words about VIBHA" };
export const dynamic = "force-dynamic";

/** A student's own words: give them, say yes or no to a shorter text, and take them back at any time. */
export default async function MyWordsPage() {
  const res = await loadMyWords();
  return (
    <PageFrame title="My words about VIBHA" back={{ href: "/me", label: "Me" }} area="me" width="reading">
      {res.ok ? (
        <MyWords data={res.data} actions={{ asked: myWordsAskedAction, save: saveMyWordsAction, answer: answerMyWordsAction, takeBack: takeBackMyWordsAction }} />
      ) : (
        <EmptyLine title="Could not load your words">Refresh the page to try again.</EmptyLine>
      )}
    </PageFrame>
  );
}
