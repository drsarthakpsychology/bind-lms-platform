import { describe, expect, it } from "vitest";
import { keywordsForApp, resolveKeywords, lookupIn } from "./keywords";
import { parseBlocks, parseModule } from "./parse";
import { tableLook } from "./table-look";

const glossary = lookupIn(new Map([["anhedonia", "Losing the ability to enjoy things."]]));
const run = (src: string, missing: string[] = []) => resolveKeywords(parseModule(src), glossary, missing);

describe("key words in the notes", () => {
  it("takes the meaning from the text, then the module's definition box, then the glossary", () => {
    const [s] = run("# P\n## 1.1 One\nWith [[anhedonia]], [[flat = showing little feeling]] and [[Deltas]]; food gave [[no joy = @anhedonia]].\n:::define Delta\nA slow wave. More text.\n:::");
    expect(s.blocks[0]).toEqual({ t: "p", text: "With [[anhedonia = Losing the ability to enjoy things.]], [[flat = showing little feeling]] and [[Deltas = A slow wave.]]; food gave [[no joy = Losing the ability to enjoy things.]]." });
  });

  it("a word nobody has explained reads as plain text and is reported", () => {
    const missing: string[] = [];
    const [s] = run("# P\n## 1.1 One\nA [[zorp]] here.", missing);
    expect(s.blocks[0]).toEqual({ t: "p", text: "A zorp here." });
    expect(missing).toEqual(["zorp"]);
  });

  it("works inside bold, lists, tables and boxes, never in headings, questions or activities", () => {
    const [s] = run('# P\n## 1.1 One\n### About [[anhedonia]]\n**Loss: [[anhedonia]] now**\n- a [[anhedonia]]\n\n| x | y |\n|---|---|\n| 1 | [[anhedonia]] |\n:::mcq\nQ: Is it [[anhedonia]]?\n- *yes\n- no\n- maybe\n:::\n:::widget reveal\n{"prompt": "[[anhedonia]]?", "answer": "yes"}\n:::');
    const mark = "[[anhedonia = Losing the ability to enjoy things.]]";
    expect(s.blocks).toMatchObject([{ text: "About anhedonia" }, { text: `**Loss:** ${mark} **now**` }, { items: [{ text: `a ${mark}` }] }, { rows: [["1", mark]] }, { items: [{ q: "Is it anhedonia?" }] }, { data: { prompt: "anhedonia?" } }]);
  });

  it("goes to the app as a glossary word older versions can draw, with its meaning beside the text", () => {
    const [s] = run("# P\n## 1.1 One\nHe has [[anhedonia]].");
    expect(keywordsForApp(s.blocks)).toEqual({ blocks: [{ t: "p", text: "He has `anhedonia`." }], words: [{ word: "anhedonia", means: "Losing the ability to enjoy things." }], links: [] });
  });

  it("a link to another section: a link in the text, plain words in a question, italic words with their target for the app", () => {
    const missing: string[] = [];
    const [s] = run("# P\n## 1.1 One\nSee **why [[fear is learned -> anxiety/1.2]]**.\n:::viva\nIs [[fear -> anxiety/1.2]] learned? :: Yes\n:::", missing);
    expect(s.blocks).toMatchObject([{ text: "See **why** [[fear is learned -> anxiety/1-2]]." }, { items: [{ q: "Is fear learned?" }] }]);
    expect(missing).toEqual([]);
    expect(keywordsForApp(s.blocks.slice(0, 1))).toEqual({ blocks: [{ t: "p", text: "See **why** *fear is learned*." }], words: [], links: [{ word: "fear is learned", moduleId: "anxiety", sectionId: "1-2" }] });
  });
});

describe("how a table is drawn on a phone", () => {
  it("knows two lists, a comparison and a list of rows", () => {
    expect(tableLook(["Serious", "Common"], [["Neutropenia", "Sedation"]])).toBe("lists");
    expect(tableLook(["Clue", "Why it matters"], [["Onset before 25", "Earlier onset is commoner"]])).toBe("compare");
    expect(tableLook(["", "Fear", "Anxiety"], [["Threat", "Now", "Later"]])).toBe("compare");
    expect(tableLook(["Type", "Meaning", "Example"], [["Mood", "Climate", "Low"]])).toBe("rows");
  });

  it("the writer's choice wins", () => {
    expect(parseBlocks(["{rows}", "| For | Against |", "|---|---|", "| a | b |"])).toMatchObject([{ t: "table", look: "rows" }]);
    expect(parseBlocks(["{lists}", "| x | y |", "|---|---|", "| a | b |", "", "| x | y |", "|---|---|", "| a | b |"])).toMatchObject([{ look: "lists" }, { look: "compare" }]);
  });
});
