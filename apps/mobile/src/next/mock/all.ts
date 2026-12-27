/**
 * Loads the invented answers of every area at the start of a mock build, so Today already sees the same people as the
 * pages behind it. An area is any file in src/next/mock that calls `addMock` (./hook.ts); it needs no line here.
 * Required only when EXPO_PUBLIC_API_MODE is "mock" (src/next/frame/root.tsx), so a live build never carries it.
 */
declare const require: { context: (dir: string, deep: boolean, match: RegExp) => { keys: () => string[]; (id: string): unknown } };
// Metro reads these three values at build time: they must stay written out like this.
const areas = require.context("./", true, /^\.\/(?!all\.).*\.tsx?$/);
for (const k of areas.keys()) areas(k);
export {};
