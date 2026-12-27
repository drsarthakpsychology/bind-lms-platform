import * as React from "react";
import { View, type ViewStyle } from "react-native";

import { Card, Row, rowsTogether } from "@/next/kit/card";
import { together } from "@/next/kit/text";

const N = "\u00a0";

test("a number stays with its word, and other words are free to break", () => {
  expect(together("Discussion. 11 am to 1 pm. Room 2. Every week")).toBe(`Discussion. 11${N}am to 1${N}pm. Room${N}2. Every week`);
  expect(together("Class, Sat 26 Dec")).toBe(`Class, Sat${N}26${N}Dec`);
  expect(together("Cohort 2, evening. Team A")).toBe(`Cohort${N}2, evening. Team${N}A`);
  expect(together("Post traumatic stress, 5 to 6 pm")).toBe(`Post traumatic stress, 5${N}to${N}6${N}pm`);
  expect(together("You came to 11 of 13. Many people")).toBe(`You came to 11${N}of${N}13. Many people`);
  // Only the space changes: the words themselves are the same.
  expect(together("Lithium 900 mg at 9 pm").replace(/\u00a0/g, " ")).toBe("Lithium 900 mg at 9 pm");
});

test("rows that follow each other stand 8 apart, other parts keep their 12, also inside a fragment", () => {
  const list = rowsTogether([
    <Card key="c" />,
    <React.Fragment key="f">
      <Row title="One" />
      {null}
      <Row title="Two" />
    </React.Fragment>,
    <Row key="r" title="Three" />,
  ]) as React.ReactElement<{ style?: ViewStyle | null }>[];
  expect(list.map((x) => (x.type === View ? (x.props.style?.marginTop ?? 0) : "card"))).toEqual(["card", 0, -4, -4]);
  expect(new Set(list.map((x) => x.key)).size).toBe(4);
});
