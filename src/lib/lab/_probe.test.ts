import {appendFileSync} from "node:fs";
import {it} from "vitest";
import {seeded,shuffle,WORD_POOL,RESERVE_WORDS,editDistanceAtMostOne} from "./scoring";
import {BIASES,BIAS_CASES} from "./experiments";
it("x",()=>{
 const W=[...WORD_POOL,"marble","bottle","cotton","spider","ribbon","turtle","walnut","pocket"];
 const all=[...W,...RESERVE_WORDS];
 for(const c of [...W]) for(const d of all) if(c!==d&&editDistanceAtMostOne(c,d)) ((...a:unknown[])=>appendFileSync("/tmp/claude-0/-home-claude/1ec55112-adfe-5420-9ed7-32620d412cb4/scratchpad/lp.txt",JSON.stringify(a)+"\n"))("near",c,d);
 for(const c of ["cherry","needle","pepper","curtain","guitar","island"]) ((...a:unknown[])=>appendFileSync("/tmp/claude-0/-home-claude/1ec55112-adfe-5420-9ed7-32620d412cb4/scratchpad/lp.txt",JSON.stringify(a)+"\n"))(c, all.filter(d=>editDistanceAtMostOne(c,d)));
 const go=(B:readonly string[])=>{const rand=seeded(11); return BIAS_CASES.map(b=>shuffle([b.bias,...shuffle(B.filter(x=>x!==b.bias),rand).slice(0,3)],rand));};
 const bad=(o:string[][])=>(o[0].includes("Diagnostic overshadowing")?1:0)+(o[6].includes("Representativeness")?1:0);
 ((...a:unknown[])=>appendFileSync("/tmp/claude-0/-home-claude/1ec55112-adfe-5420-9ed7-32620d412cb4/scratchpad/lp.txt",JSON.stringify(a)+"\n"))(bad(go(BIASES)),go(BIASES)[0],go(BIASES)[6]);
 for(let s=1;s<60;s++){const B=shuffle(BIASES,seeded(s)); if(!bad(go(B))){((...a:unknown[])=>appendFileSync("/tmp/claude-0/-home-claude/1ec55112-adfe-5420-9ed7-32620d412cb4/scratchpad/lp.txt",JSON.stringify(a)+"\n"))("ok order",B);break;}}
});
