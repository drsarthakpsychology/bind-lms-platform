import * as React from "react";
import Link from "next/link";
import { readKeyword, readLink } from "@/lib/study/keywords";
import { KeyWord } from "./key-word";

/** Inline formatting for course text: **bold**, *italic* [[key word = meaning]] and [[link -> module/2.3]]. Everything else is plain text. */
export function Rich({ text }: { text: string }) {
  const out: React.ReactNode[] = [];
  const re = /\[\[([^[\]]+)\]\]|\*\*(.+?)\*\*|\*(?!\s)(.+?)\*/g;
  let last = 0;
  let k = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1] !== undefined) {
      const to = readLink(m[1]);
      const { word, means } = readKeyword(m[1]);
      if (to)
        out.push(
          <Link key={k++} href={`/study/${to.moduleId}/${to.sectionId}`} prefetch={false} className="rounded-[3px] font-semibold text-link underline decoration-2 underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring">
            {word}
          </Link>,
        );
      else out.push(means ? <KeyWord key={k++} word={word} means={means} /> : word);
    } else if (m[2] !== undefined) out.push(<strong key={k++} className="font-semibold">{m[2]}</strong>);
    else out.push(<em key={k++}>{m[3]}</em>);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}

/** Strip a trailing [core]/[extra] tag from a heading, returning the tag separately. */
export function splitTag(text: string): { text: string; tag?: "core" | "extra" } {
  const m = text.match(/^(.*?)\s*\[(core|extra)\]\s*$/);
  return m ? { text: m[1], tag: m[2] as "core" | "extra" } : { text };
}
