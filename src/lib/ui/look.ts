/**
 * The `look_blocks` switch: the Blocks look (owner, 23 Dec 2026): bold tiles,
 * Blocks blue, lime for the one main action, and the new places in the menus.
 * One row in feature_flags (key "look_blocks"):
 *   no row (or "live") → on for admins only, including "view as student"
 *   "unlocked" (= on)  → on for everyone
 *   "off"              → on for nobody (the look before it)
 * It is a skin over the current design (tokens and shared parts,
 * :root:has([data-look="blocks"]) in globals.css). Only Today and the menus
 * have their own screens. Pure, so every caller asks the same question.
 */
export const LOOK_FLAG = "look_blocks";

type Flags = Record<string, string | undefined> | null | undefined;

/** Switched on by hand for everyone. */
export function lookUnlocked(flags: Flags): boolean {
  const s = flags?.[LOOK_FLAG];
  return s === "unlocked" || s === "on";
}

/** Is Blocks on for this role? It needs the current design under it, so ui_v2 "off" keeps it off for admins too. */
export function blocksFor(flags: Flags, role: string | null | undefined): boolean {
  if (lookUnlocked(flags)) return true;
  if (flags?.[LOOK_FLAG] === "off" || flags?.ui_v2 === "off") return false;
  return role === "admin" || role === "view_admin";
}
