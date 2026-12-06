import * as fs from "fs";
import * as path from "path";

/**
 * Round 11: a screen a student taps open goes through pushOnce, so a double tap opens one
 * screen. A bare router.push in a press handler fails here. Opening from a notification or
 * a redirect is not a tap and is the only place left on the list.
 */
const SRC = path.join(__dirname, "..", "src");
const NOT_A_TAP = new Set(["api/prefetch.ts", "push/index.ts", "motion/grow.tsx"]);

function walk(dir: string, out: string[] = []): string[] {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) walk(p, out);
    else if (/\.(ts|tsx)$/.test(name)) out.push(p);
  }
  return out;
}

describe("taps open a screen once", () => {
  it("no press handler calls router.push directly", () => {
    const bad: string[] = [];
    for (const file of walk(SRC)) {
      const rel = path.relative(SRC, file).split(path.sep).join("/");
      if (NOT_A_TAP.has(rel)) continue;
      fs.readFileSync(file, "utf8")
        .split("\n")
        .forEach((line, i) => {
          if (/\brouter\.push\(/.test(line)) bad.push(`${rel}:${i + 1}`);
        });
    }
    expect(bad).toEqual([]);
  });
});

import { clearReplayLog, readReplayLog, replayEpoch, writeReplayLog } from "@/practise/cases/investigate";

describe("the replay log", () => {
  it("an older save that lands after Start again does not bring the old moves back", async () => {
    const id = "case-r11";
    const epoch = replayEpoch(id);
    await writeReplayLog(id, [1, 2], epoch);
    expect(await readReplayLog(id)).toEqual([1, 2]);
    // A move is out on the network, the student taps Start again, then the move's answer arrives.
    const late = writeReplayLog(id, [1, 2, 3], epoch);
    const cleared = clearReplayLog(id);
    await Promise.all([late, cleared]);
    expect(await readReplayLog(id)).toEqual([]);
    // A save that began before the clear is dropped; one from the new round is kept.
    await writeReplayLog(id, [9], epoch);
    expect(await readReplayLog(id)).toEqual([]);
    await writeReplayLog(id, [4], replayEpoch(id));
    expect(await readReplayLog(id)).toEqual([4]);
  });
});
