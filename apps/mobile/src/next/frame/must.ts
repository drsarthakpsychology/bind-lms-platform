import { createStore } from "@/lib/store";

/**
 * A page a person has to finish before anything else, such as choosing the OPD days. While it is set every other page
 * leads back to it. The area that knows says so, and takes it away again:
 *   mustStore.set({ to: "/clinic/choose" })   mustStore.set({ to: null })
 * `free` are pages that stay open all the same (help, settings to sign out).
 */
export const mustStore = createStore<{ to: string | null; free: string[]; /** The page itself found nothing to fill: nobody is held on a dead end. */ let: boolean }>({ to: null, free: ["/help", "/help/message", "/settings", "/calls", "/clinic/change", "/clinic/scan", "/doubts/ask"], let: false });
