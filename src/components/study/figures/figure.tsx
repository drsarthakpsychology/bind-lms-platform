"use client";

import type { FigureData } from "@/lib/study/types";
import { FigureView } from "./figure-view";
import { FIGURES } from "./registry";

/** Any figure, with the whole library at hand (tests and server drawings). Pages use LazyFigure, which loads one file of it. */
export function Figure({ d }: { d: FigureData }) {
  return <FigureView d={d} f={FIGURES[d.id]} />;
}
