"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import type { FigureData } from "@/lib/study/types";
import { FigureView } from "./figure-view";
import { FIGURE_ALIAS, figureFile, type FigureFile } from "./files";
import { withLeaders } from "./leaders";
import type { FigureDef } from "./types";

type One = React.ComponentType<{ d: FigureData }>;

/** A file of drawings as one component that draws the figure asked for. Files export figures one by one or as a list. */
function from(file: Record<string, unknown>): One {
  const all = new Map<string, FigureDef>();
  for (const x of Object.values(file).flat()) if (x && typeof x === "object" && "viewBox" in x && "art" in x) all.set((x as FigureDef).id, x as FigureDef);
  return function FileFigure({ d }) {
    const drawing = all.get(FIGURE_ALIAS[d.id] ?? d.id);
    const f = React.useMemo(() => (drawing ? withLeaders(drawing) : undefined), [drawing]);
    return <FigureView d={d} f={f} />;
  };
}

/** `loading` holds the figure's place until its file is in. */
export function lazyFigure(loading: () => React.ReactNode): One {
  const FILES: Record<FigureFile, One> = {
    "anatomy/body": dynamic(() => import("./anatomy/body").then(from), { loading }),
    "anatomy/brain-base": dynamic(() => import("./anatomy/brain-base").then(from), { loading }),
    "anatomy/brain-surface": dynamic(() => import("./anatomy/brain-surface").then(from), { loading }),
    "anatomy/brainstem": dynamic(() => import("./anatomy/brainstem").then(from), { loading }),
    "anatomy/cells": dynamic(() => import("./anatomy/cells").then(from), { loading }),
    "anatomy/chem": dynamic(() => import("./anatomy/chem").then(from), { loading }),
    "anatomy/cortex": dynamic(() => import("./anatomy/cortex").then(from), { loading }),
    "anatomy/head": dynamic(() => import("./anatomy/head").then(from), { loading }),
    "anatomy/sections": dynamic(() => import("./anatomy/sections").then(from), { loading }),
    "anatomy/senses": dynamic(() => import("./anatomy/senses").then(from), { loading }),
    "charts/classics": dynamic(() => import("./charts/classics").then(from), { loading }),
    "charts/clinical": dynamic(() => import("./charts/clinical").then(from), { loading }),
    "charts/core-fields": dynamic(() => import("./charts/core-fields").then(from), { loading }),
    "charts/course": dynamic(() => import("./charts/course").then(from), { loading }),
    "charts/curves": dynamic(() => import("./charts/curves").then(from), { loading }),
    "charts/eeg": dynamic(() => import("./charts/eeg").then(from), { loading }),
    "charts/methods": dynamic(() => import("./charts/methods").then(from), { loading }),
    "charts/pharm": dynamic(() => import("./charts/pharm").then(from), { loading }),
    "charts/pharm2": dynamic(() => import("./charts/pharm2").then(from), { loading }),
    "charts/studies": dynamic(() => import("./charts/studies").then(from), { loading }),
    "charts/therapy": dynamic(() => import("./charts/therapy").then(from), { loading }),
  };
  return function LazyFigure({ d }) {
    const file = figureFile(d.id);
    if (!file) return null;
    const Drawing = FILES[file];
    return <Drawing d={d} />;
  };
}
