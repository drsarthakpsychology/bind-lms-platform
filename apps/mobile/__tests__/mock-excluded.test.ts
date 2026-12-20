import * as fs from "fs";
import * as path from "path";

/**
 * The sample answers added for the browser build must be reachable only through
 * the mock-mode switch, so a release build (EXPO_PUBLIC_API_MODE not "mock")
 * drops them: Metro replaces the variable at build time and the branch with the
 * require is never taken.
 */
const SRC = path.join(__dirname, "..", "src");
const read = (f: string) => fs.readFileSync(path.join(SRC, f), "utf8");
const SWITCH = /process\.env\.EXPO_PUBLIC_API_MODE === "mock" \? require\("([^"]+)"\)/g;

describe("sample modules load only in mock builds", () => {
  it("the Lab and the play mocks are required behind the switch", () => {
    const server = read("api/mock/server.ts");
    const targets = [...server.matchAll(SWITCH)].map((m) => m[1]);
    expect(targets).toEqual(expect.arrayContaining(["@/practise/mock", "./lab", "./testing"]));
    expect(server).not.toMatch(/^import .* from "\.\/lab/m);
    expect(server).not.toMatch(/^import .* from "@\/practise\/mock/m);
  });

  it("OPD teams are required behind the switch from the clinic mock", () => {
    const clinic = read("clinic/mock.ts");
    expect([...clinic.matchAll(SWITCH)].map((m) => m[1])).toEqual(expect.arrayContaining(["./mock-teams", "./mock-rounds", "./mock-plan"]));
    // Only a type may be imported statically (erased at build time).
    expect(clinic).not.toMatch(/^import (?!type).*mock-teams/m);
    expect(clinic).not.toMatch(/^import .*mock-rounds/m);
    expect(clinic).not.toMatch(/^import .*mock-plan/m);
  });

  it("nothing outside the mock folders imports the new sample files", () => {
    // module file: the text that names it in an import, and who may import it
    const owners: Record<string, { says: RegExp; allowed: string[] }> = {
      "api/mock/lab/practical": { says: /from "\.\/practical"/, allowed: ["api/mock/lab/index.ts"] },
      "practise/mock/investigate": { says: /from "\.\/investigate"/, allowed: ["practise/mock/cases.ts"] },
      "clinic/mock-teams": { says: /mock-teams"/, allowed: ["clinic/mock.ts", "clinic/mock-rounds.ts", "clinic/mock-plan.ts"] },
      "clinic/mock-rounds": { says: /mock-rounds"/, allowed: ["clinic/mock.ts"] },
      "clinic/mock-plan": { says: /mock-plan"/, allowed: ["clinic/mock.ts"] },
    };
    const walk = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
    for (const file of walk(SRC).filter((f) => /\.(ts|tsx)$/.test(f))) {
      const rel = path.relative(SRC, file).split(path.sep).join("/");
      const text = fs.readFileSync(file, "utf8");
      for (const [mod, o] of Object.entries(owners)) {
        // "./practical" and "./investigate" are common names: only the mock folders' own files can mean the sample modules.
        const local = rel.startsWith(mod.split("/").slice(0, -1).join("/") + "/");
        const refs = o.says.test(text) && (mod.startsWith("clinic/mock-") || local);
        if (refs && !o.allowed.includes(rel) && rel !== `${mod}.ts`) throw new Error(`${rel} reaches ${mod}`);
      }
    }
  });
});
