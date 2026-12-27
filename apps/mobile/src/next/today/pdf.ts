import { File, Paths } from "expo-file-system";
import * as React from "react";
import { PixelRatio } from "react-native";

import { reasonOf } from "@/api/errors";
import { config } from "@/lib/config";
import { paperFile } from "@/next/api/today";
import { pdfPages, type RenderedPage } from "../../../modules/pdf-pages/src";

/**
 * One PDF for reading inside the app: a private link is asked for, the file goes to the app's own cache, the phone
 * draws its pages, and everything is deleted when he closes it. Nothing of a paper stays on the phone.
 */
export type Doc = { phase: "loading" } | { phase: "ready"; pages: number; path: string } | { phase: "sample"; pages: number } | { phase: "browser"; url: string } | { phase: "broken"; why: string };

const forget = (uris: string[]) => {
  for (const uri of uris) {
    try {
      const f = new File(uri);
      if (f.exists) f.delete();
    } catch {
      /* already gone */
    }
  }
};

export function usePdf(path: string | null, again: number): Doc {
  const [doc, setDoc] = React.useState<{ of: string; doc: Doc }>({ of: "", doc: { phase: "loading" } });
  const id = `${path}|${again}`;
  React.useEffect(() => {
    if (!path) return;
    let live = true;
    const made: string[] = [];
    const tell = (d: Doc) => {
      if (live) setDoc({ of: id, doc: d });
    };
    void (async () => {
      try {
        const { url } = await paperFile(path);
        if (config.apiMode === "mock") return tell({ phase: "sample", pages: 3 + (path.length % 4) });
        if (!pdfPages.available()) return tell({ phase: "browser", url });
        const target = new File(Paths.cache, `paper-${Date.now().toString(36)}.pdf`);
        const file = await File.downloadFileAsync(url, target);
        made.push(file.uri);
        if (!live) return forget(made);
        tell({ phase: "ready", path: file.uri, pages: await pdfPages.pageCount(file.uri) });
      } catch (e) {
        tell({ phase: "broken", why: reasonOf(e) });
      }
    })();
    return () => {
      live = false;
      forget(made);
    };
  }, [path, again, id]);
  return doc.of === id ? doc.doc : { phase: "loading" };
}

/** One page as a picture, sharp enough to zoom into. The next page is drawn ahead. */
export function usePage(doc: Doc, n: number, width: number): RenderedPage | null | "failed" {
  const [drawn, setDrawn] = React.useState<Record<string, RenderedPage | "failed">>({});
  const file = doc.phase === "ready" ? doc.path : null;
  const pages = doc.phase === "ready" ? doc.pages : 0;
  const w = Math.min(2400, Math.round(width * PixelRatio.get() * 1.8));
  const made = React.useRef<string[]>([]);
  React.useEffect(() => () => forget(made.current), [file]);
  React.useEffect(() => {
    if (!file) return;
    let live = true;
    void (async () => {
      for (const i of [n, n + 1]) {
        if (!live || i > pages) return;
        try {
          const p = await pdfPages.renderPage(file, i - 1, w);
          made.current.push(p.uri);
          if (live) setDrawn((d) => ({ ...d, [`${file}|${i}`]: p }));
        } catch {
          if (live) setDrawn((d) => ({ ...d, [`${file}|${i}`]: "failed" }));
        }
      }
    })();
    return () => {
      live = false;
    };
  }, [file, pages, n, w]);
  return file ? (drawn[`${file}|${n}`] ?? null) : null;
}
