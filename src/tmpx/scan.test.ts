import { it } from "vitest";
import { MODULES } from "@/lib/study";
import { splitSection } from "@/lib/study/chunk";
it("scan", () => {
  const o: string[] = []; let n=0;
  for (const m of MODULES) for (const s of m.sections) for (const q of splitSection(s).mcq) { n++;
    q.options.forEach((t,i)=>{ if (/\b(above|below|all of|none of|both|neither|either of|options?)\b|\b[A-Ea-e] (and|or|&) [A-Ea-e]\b|all (three|four|these)|none$/i.test(t)) o.push(`O${i}/${q.options.length} ${t.slice(0,100)}`); });
    const w = JSON.stringify(q.why ?? "") + q.q; const h = w.match(/.{0,40}(\b(option|choice|answer)s? \(?[A-Ea-e1-5]\b|\([a-eA-E]\)|\b(first|second|third|last|fourth) (option|choice|answer)).{0,40}/); if (h) o.push("W " + h[0]);
  }
  console.log(n, o.length, "\n"+o.join("\n"));
});
