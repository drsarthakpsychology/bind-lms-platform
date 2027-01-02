/** Every action names its line in the one list (src/next/action-policy.ts), and does what that line promises. */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import * as ts from "typescript";

import { POLICY, policyOf, type Policy } from "@/next/action-policy";

const ROOT = join(__dirname, "../src/next");
const files = (dir: string): string[] => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? files(join(dir, f)) : /\.tsx?$/.test(f) ? [join(dir, f)] : []));
/** The doors themselves pass on what they were given. */
const DOORS = new Set(["undo.ts", "held.ts", "opd/parts.tsx"]);
type Call = { at: string; fn: string; policy: Policy[] | null; has: Set<string>; spread: boolean };

const calls: Call[] = [];
const named = new Set<string>();
for (const f of files(ROOT)) {
  const name = f.slice(ROOT.length + 1);
  const src = ts.createSourceFile(f, readFileSync(f, "utf8"), ts.ScriptTarget.Latest, true, f.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const ours = (fn: string) => new RegExp(`import[^;]*\\b${fn}\\b[^;]*from "(@/next/kit|\\.\\./kit|@/next/undo|@/next/held|\\./parts)"`).test(src.text);
  const walk = (n: ts.Node): void => {
    if (ts.isStringLiteral(n) && n.text in POLICY && name !== "action-policy.ts") named.add(n.text);
    if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && !DOORS.has(name)) {
      const fn = n.expression.text;
      // `act` is a name of many things; here only that of the OPD pages.
      if ((["later", "laterHeld", "confirmed", "sure"].includes(fn) || (fn === "act" && name.startsWith("opd/"))) && ours(fn)) {
        const o = n.arguments[0];
        const props = o && ts.isObjectLiteralExpression(o) ? o.properties : null;
        const p = props?.find((x) => x.name?.getText() === "policy");
        const words = p ? [...p.getText().matchAll(/"([\w.]+)"/g)].map((m) => m[1] as Policy).filter((x) => x in POLICY) : null;
        calls.push({ at: `${name}:${src.getLineAndCharacterOfPosition(n.getStart()).line + 1}`, fn, policy: words, has: new Set(props?.map((x) => x.name?.getText() ?? "")), spread: !props || (!!p && ts.isShorthandPropertyAssignment(p)) || props.some((x) => ts.isSpreadAssignment(x)) });
      }
    }
    n.forEachChild(walk);
  };
  walk(src);
}
/** `policy,` alone: the caller gives it, and the type makes it one of the list. */
const modes = (c: Call) => (c.policy ?? []).map((p) => policyOf(p).mode);

test("the calls are found", () => expect(calls.length).toBeGreaterThan(80));
test("every call names its policy", () => {
  // `...o` stands for a part written just above it, which the type check makes name its policy.
  expect(calls.filter((c) => !c.policy?.length && !c.spread).map((c) => c.at)).toEqual([]);
});
test("what asks has one question, or a panel that asked", () => {
  expect(calls.filter((c) => modes(c).includes("ask") && !c.has.has("ask") && !c.has.has("asked")).map((c) => c.at)).toEqual([]);
});
test("what has Undo can really be taken back, or is kept on the phone until it goes", () => {
  const loose = calls.filter((c) => c.fn === "later" && !c.spread && modes(c).includes("undo") && !["undo", "keep", "local"].some((x) => c.has.has(x)));
  // A new message keeps its own words (src/next/messages/act.ts).
  expect(loose.filter((c) => !c.policy!.includes("message.new")).map((c) => c.at)).toEqual([]);
});
test("nothing says that somebody was told before the notice is out", () => {
  for (const f of files(ROOT).filter((x) => !x.includes("/mock/"))) expect([f, /note: [^\n]*\b(was|were) told\b/.test(readFileSync(f, "utf8").replace("Nobody was told", ""))]).toEqual([f, false]);
});
test("no line of the list is unused", () => expect(Object.keys(POLICY).filter((k) => !named.has(k))).toEqual([]));
test("money, access, certificates and what tells many people never go with one tap", () => {
  for (const p of ["enquiry.paid", "access.scope", "certificate.step", "letter.ready", "opd.cancel", "session.cancel", "student.end", "course.removeFile", "work.acceptMany"] as const) expect([p, policyOf(p).mode]).toEqual([p, "ask"]);
  for (const p of ["session.mark", "opd.mark", "work.decide", "student.pause"] as const) expect([p, policyOf(p).mode]).toEqual([p, "undo"]);
});
