import * as React from "react";

import { font, T, type TProps } from "@/next/practise/kit";
import { parseInline } from "@/study/inline";

/** Course words with their marks: **bold**, *italic* and `clinical words`. */
export function Rich({ text, ...props }: { text: string } & Omit<TProps, "children">) {
  const read = props.v === "read";
  return (
    <T {...props}>
      {parseInline(text).map((p, i) =>
        p.bold || p.italic || p.term ? (
          <T key={i} tone={props.tone} style={{ fontFamily: p.italic ? font.readItalic : read ? font.readBold : font.bold }}>
            {p.text}
          </T>
        ) : (
          p.text
        ),
      )}
    </T>
  );
}
