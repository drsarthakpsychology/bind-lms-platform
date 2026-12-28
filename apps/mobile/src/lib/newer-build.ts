/** The newer build to offer, or null. The number is checked here too: right after an update the saved answer is still the old one. */
export function newerBuild(update: { build?: unknown; url?: unknown } | null | undefined, mine: string): string | null {
  const url = update?.url;
  return typeof update?.build === "number" && update.build > Number(mine) && typeof url === "string" && url.startsWith("https://") ? url : null;
}
