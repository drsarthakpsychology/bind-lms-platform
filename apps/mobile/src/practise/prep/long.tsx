import { Redirect, useLocalSearchParams } from "expo-router";

import { AnswersHome, questionPath } from "./answers";

/** Long answers. An old link to one question (?subject=&topic=&id=) opens that question. */
export function LongScreen() {
  const p = useLocalSearchParams<{ id?: string }>();
  return p.id ? <Redirect href={questionPath("long", p.id) as never} /> : <AnswersHome kind="long" />;
}

export function ShortScreen() {
  return <AnswersHome kind="short" />;
}
