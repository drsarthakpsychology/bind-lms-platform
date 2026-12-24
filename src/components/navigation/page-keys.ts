export type KeyRow = { keys: string; does: string };

const ALWAYS: KeyRow[] = [
  { keys: "Ctrl K", does: "Search everything" },
  { keys: "?", does: "Show this list" },
];
const QUEUE: KeyRow[] = [
  { keys: "J", does: "Next one" },
  { keys: "K", does: "The one before" },
];

/** The keys that work on this page, the page's own first. Pure, so a test can read it. */
export function keysFor(path: string, listBox: boolean): KeyRow[] {
  const slash: KeyRow = { keys: "/", does: listBox ? "Go to this list's search box" : "Search everything" };
  const own: KeyRow[] = path.startsWith("/admin/emails")
    ? [{ keys: "C", does: "Write an email" }, { keys: "J", does: "Next email" }, { keys: "K", does: "The email before" }, { keys: "E", does: "Archive" }, { keys: "U", does: "Back to the list" }]
    : /^\/admin\/(submissions\/review|doubts\/[^/]+|clinic\/session\/[^/]+$)/.test(path)
      ? QUEUE
      : /^\/courses\/[^/]+\/lessons\//.test(path)
        ? [{ keys: "Space", does: "Play or pause (click the video first)" }, { keys: "Left, Right", does: "Back or forward a little" }, { keys: "Up, Down", does: "Louder or softer" }, { keys: "M", does: "Sound off or on" }, { keys: "F", does: "Full screen" }]
        : /^\/prep\/(?!long|short|written|saved|interview)[^/]+/.test(path)
          ? [{ keys: "1 to 4", does: "Pick an answer" }, { keys: "N", does: "Next question" }]
          : [];
  return [...own, slash, ...ALWAYS];
}
