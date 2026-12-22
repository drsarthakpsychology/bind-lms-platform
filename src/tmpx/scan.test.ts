import { it } from "vitest";
import { MODULES } from "@/lib/study";
import { mcqKey } from "@/lib/study/test-grade";
import { splitSection } from "@/lib/study/chunk";
import { testSection } from "@/lib/study/plan";
import { checkpoints, checkpointQuestions } from "@/lib/study/checkpoints";
it("scan", () => {
  const out: string[] = []; let n = 0; const pos=[0,0,0,0,0,0]; const refs: string[]=[]; let dupopt=0;
  const chk = (base: string, qs: any[]) => { const seen = new Map<string, any>(); for (const q of qs) { n++; pos[q.answer]++; const k = mcqKey(base, q); const h = seen.get(k); if (h) out.push(`${base} DUP ${h.q === q.q ? "sametext" : "HASH"} sameopts=${JSON.stringify(h.options)===JSON.stringify(q.options)} ${h.answer}/${q.answer} ${q.q.slice(0,80)}`); seen.set(k,q);
    if (new Set(q.options.map((o:string)=>o.trim().toLowerCase())).size !== q.options.length) { dupopt++; out.push(`${base} DUPOPT ${JSON.stringify(q.options)}`); }
    q.options.forEach((o: string, i: number) => { if (/\b(above|below|all of|none of|both|neither|either of|options?\b)/i.test(o)) refs.push(`${i}/${q.options.length} ${o}`.slice(0,110)); });
    if (typeof q.why === "string" && /\b(option|choice)s? ?\(?[A-Ea-e1-5]\b|\([a-e]\)/.test(q.why)) refs.push("WHY " + q.why.slice(0,160)); if (/\b(option|choice)s? ?\(?[A-Ea-e1-5]\b|(first|last|second) (option|choice)/i.test(q.q)) refs.push("Q " + q.q.slice(0,160)); } };
  for (const m of MODULES) { const t = testSection(m); if (t) chk(m.id, splitSection(t).mcq); for (const cp of checkpoints(m)) chk(cp.key, checkpointQuestions(m, cp).mcq); for (const s of m.sections) if ((s as any).levelCheck) chk(`${m.id}@${(s as any).levelCheck}`, splitSection(s).mcq); 
   if (m.id==="interview-mse") for (const cp of checkpoints(m)) for (const q of checkpointQuestions(m,cp).mcq) if (/r3cr61|17pda06/.test(mcqKey(cp.key,q))) console.log(JSON.stringify(q)); }
  console.log(n, pos, dupopt, out.length, "\n"+out.slice(0,40).join("\n"), "\nREFS", refs.length, "\n"+refs.slice(0,90).join("\n"));
});
