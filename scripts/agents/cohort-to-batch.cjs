/* eslint-disable @typescript-eslint/no-require-imports -- a plain Node script */
// Words he reads: cohort becomes batch. Only text (JSX text, sentences, label props), never keys, paths, columns or ids.
const ts=require('typescript'),fs=require('fs'),path=require('path');
const write=process.argv[2]==='write', roots=process.argv.slice(3), out=[];
const swap=t=>t.replace(/\b(C|c)ohort(s?)\b(?! (One|Two|Three|Four|\d))/g,(m,c,s)=>(c==='C'?'B':'b')+'atch'+(s?'es':''));
const PROPS=new Set(['label','title','placeholder','hint','meta','name','allLabel','body','lead','what','noun','text','confirm','description','one','many','summary','empty','emptyText','eyebrow','about','aria-label','accessibilityLabel','done']);
function files(d){return fs.statSync(d).isFile()?[d]:fs.readdirSync(d).flatMap(f=>files(path.join(d,f)))}
for(const f of roots.flatMap(files)){ if(!/\.tsx?$/.test(f)||/\.test\.|mock|review-csv/.test(f))continue;
 const src=fs.readFileSync(f,'utf8'); if(!/cohort/i.test(src))continue;
 const sf=ts.createSourceFile(f,src,ts.ScriptTarget.Latest,true,f.endsWith('x')?ts.ScriptKind.TSX:ts.ScriptKind.TS), ed=[];
 const prop=n=>{let p=n.parent;while(p&&(ts.isConditionalExpression(p)||ts.isJsxExpression(p)||ts.isParenthesizedExpression(p)||ts.isBinaryExpression(p)&&['||','??'].includes(p.operatorToken.getText())))p=p.parent;return p&&(ts.isJsxAttribute(p)||ts.isPropertyAssignment(p))?p.name.getText().replace(/["']/g,''):null};
 const skip=n=>{for(let p=n.parent,k=0;p&&k<4;p=p.parent,k++){if(ts.isImportDeclaration(p)||ts.isLiteralTypeNode(p))return true;if(ts.isCallExpression(p)){const e=p.expression.getText();if(/\.(select|from|eq|in|order|is|neq|or|includes|get|set|append|test|match|startsWith|insert|upsert|rpc)$/.test(e))return true;return false}}return false};
 const add=(n,s,e)=>{const t=src.slice(s,e),r=swap(t);if(r!==t)ed.push([s,e,r])};
 const visit=n=>{
  if(ts.isJsxText(n))add(n,n.getStart(),n.end);
  else if((ts.isStringLiteral(n)||ts.isNoSubstitutionTemplateLiteral(n))&&!skip(n)){const v=n.text,p=prop(n);
    if(!/^[\/.@]|[_=&]|\?\w|\bas\b.*\(|:\w/.test(v)&&(/\s/.test(v)&&!/^[a-z_, ()*!:]+$/.test(v)||/^Cohorts?$/.test(v)||(p&&PROPS.has(p)&&/\bcohorts?\b/.test(v)&&!/^cohorts?$/.test(v))||(p&&['what','one','many','noun'].includes(p))||(/\s/.test(v)&&!/,/.test(v))))add(n,n.getStart()+1,n.end-1)}
  else if(ts.isTemplateExpression(n)&&!skip(n)){const all=[n.head,...n.templateSpans.map(s=>s.literal)];const txt=all.map(x=>x.text).join(' ');
    if(!/[\/&=]|\?\w/.test(txt)&&/[a-z]+ /i.test(txt))for(const x of all)add(x,x.getStart()+1,x.end-(x.kind===ts.SyntaxKind.TemplateTail?1:2))}
  ts.forEachChild(n,visit)};
 visit(sf); if(!ed.length)continue; ed.sort((a,b)=>b[0]-a[0]); let r=src; for(const[s,e,t]of ed)r=r.slice(0,s)+t+r.slice(e);
 for(const[s,e,t]of ed)out.push(path.relative('.',f)+': '+t.trim().replace(/\s+/g,' ').slice(0,110)); if(write)fs.writeFileSync(f,r)}
console.log(out.length);console.log(out.join('\n'))

/* Run again after a merge brings the old word back:
 * node scripts/agents/cohort-to-batch.cjs dry apps/mobile/src/admin apps/mobile/src/clinic/admin "src/app/(dashboard)/admin" src/components/admin src/components/navigation src/lib/admin
 * ("write" in place of "dry" changes the files; student names like "Cohort 2" stay.) */
