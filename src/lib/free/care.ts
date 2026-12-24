/** The same tool inside Me: "/free/calm/breathing" is "/me/care/breathing"; the lists are "/me/care". */
export function careHref(href: string): string {
  const id = /^\/free\/(?:calm|tests)\/([a-z0-9-]+)$/.exec(href)?.[1];
  return id ? `/me/care/${id}` : "/me/care";
}
