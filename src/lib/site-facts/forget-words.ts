import "server-only";
import { revalidateTag } from "next/cache";

export const WORDS_TAG = "student-words";
/**
 * Students' own words are read again on the next visit of a public page. Called
 * whenever words, or a person who may have written some, change. It never stops
 * the change itself: the row and the person's state decide what is public.
 */
export function forgetWords(): void {
  try {
    revalidateTag(WORDS_TAG, { expire: 0 });
  } catch (e) {
    console.warn("student words: pages not made new at once:", e instanceof Error ? e.message : e);
  }
}
