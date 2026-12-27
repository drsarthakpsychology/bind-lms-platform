import type { TodayKind } from "@/api/contract-today";
import { createStore } from "@/lib/store";

/** Where he left the queue, for the strip "4 left" on the other tabs. Not `inside`: he is not in the middle of it. */
export const placeStore = createStore<{ kind: TodayKind | null; key: string | null; inside: boolean }>({ kind: null, key: null, inside: false });
