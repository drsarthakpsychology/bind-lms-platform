// Test helper for the source scans (client-boundary.test.ts, stale-writes.test.ts). Not used by the site.

/**
 * Source with its comments removed. Reads strings, template text and regular
 * expressions as what they are, so a "files/*" inside a string never opens a
 * comment that would hide the imports after it.
 */
export function stripComments(src: string): string {
  const n = src.length;
  let out = "";
  let i = 0;
  // The last real character, to tell a regular expression from a division.
  let last = "";
  // One entry per open "${" of template text: the brace depth inside it.
  const holes: number[] = [];

  const copyString = (quote: string) => {
    const start = i++;
    // A stray quote in page text ends with its line.
    while (i < n && src[i] !== quote && src[i] !== "\n") i += src[i] === "\\" ? 2 : 1;
    if (src[i] === quote) i++;
    out += src.slice(start, i);
  };
  /** Copies template text up to its closing backtick or the next "${". */
  const copyTemplate = () => {
    const start = i;
    while (i < n) {
      if (src[i] === "\\") i += 2;
      else if (src[i] === "`") {
        i++;
        break;
      } else if (src[i] === "$" && src[i + 1] === "{") {
        i += 2;
        holes.push(0);
        break;
      } else i++;
    }
    out += src.slice(start, i);
  };

  while (i < n) {
    const c = src[i];
    const next = src[i + 1];
    if (c === "/" && next === "/") {
      while (i < n && src[i] !== "\n") i++;
      continue;
    }
    if (c === "/" && next === "*") {
      const end = src.indexOf("*/", i + 2);
      i = end < 0 ? n : end + 2;
      out += " ";
      continue;
    }
    if (c === '"' || c === "'") {
      copyString(c);
      last = c;
      continue;
    }
    if (c === "`") {
      out += c;
      i++;
      copyTemplate();
      last = c;
      continue;
    }
    if (holes.length && c === "{") holes[holes.length - 1]++;
    if (holes.length && c === "}") {
      if (holes[holes.length - 1] === 0) {
        holes.pop();
        out += c;
        i++;
        copyTemplate();
        last = "`";
        continue;
      }
      holes[holes.length - 1]--;
    }
    if (c === "/" && (last === "" || /[(,=:[!&|?{};+\-*%~^]/.test(last) || /\b(?:return|typeof|case|do|else|void|throw|await|yield)\s*$/.test(out.slice(-12)))) {
      // A regular expression: copy to its closing slash (a slash inside [...] does not close it).
      const start = i++;
      let inClass = false;
      while (i < n && src[i] !== "\n" && (inClass || src[i] !== "/")) {
        if (src[i] === "\\") i++;
        else if (src[i] === "[") inClass = true;
        else if (src[i] === "]") inClass = false;
        i++;
      }
      if (src[i] === "/") i++;
      out += src.slice(start, i);
      last = "/";
      continue;
    }
    out += c;
    if (!/\s/.test(c)) last = c;
    i++;
  }
  return out;
}

/** Is `d` ("use client", "use server") the file's first statement? Leading comments are skipped one at a time, so a file full of comments is quick too. */
export function hasDirective(src: string, d: string): boolean {
  let rest = src.trimStart();
  for (;;) {
    const end = rest.startsWith("//") ? rest.indexOf("\n") + 1 : rest.startsWith("/*") ? rest.indexOf("*/", 2) + 2 : 0;
    if (end < 2) return rest.startsWith(`"${d}"`) || rest.startsWith(`'${d}'`);
    rest = rest.slice(end).trimStart();
  }
}
