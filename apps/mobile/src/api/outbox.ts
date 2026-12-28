import { api, beforeSignOut, onSignedOut } from "@/auth";
import { createOutbox, withAge } from "@/lib/outbox";
import { prefs } from "@/lib/storage";
import type { SaveResult } from "./contract";

/** The app's one save outbox (see src/lib/outbox.ts). */
export const outbox = createOutbox({ store: prefs, post: (items, key) => api.post<SaveResult>("/save", { items: items.map((i) => withAge(i)) }, { key }) });
beforeSignOut(() => outbox.flush());
onSignedOut(() => void outbox.clear());
