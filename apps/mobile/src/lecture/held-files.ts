import { Directory, File, Paths } from "expo-file-system";

/**
 * Files of a lecture (a PDF, the pictures of its pages, a picture) are on the phone only while they are open.
 * `drop` deletes them. A file that arrives after that (he left while it was still coming) is deleted as it arrives:
 * it used to stay on the phone for good.
 */
export type Held = { add: (uri: string) => void; drop: () => void };

const open = new Set<string>();
const nameOf = (uri: string): string => uri.slice(uri.lastIndexOf("/") + 1);

function remove(uri: string): void {
  open.delete(nameOf(uri));
  try {
    const f = new File(uri);
    if (f.exists) f.delete();
  } catch {
    /* already gone */
  }
}

export function holdFiles(): Held {
  let closed = false;
  const uris: string[] = [];
  return {
    add: (uri) => {
      if (closed) return remove(uri);
      uris.push(uri);
      open.add(nameOf(uri));
    },
    drop: () => {
      closed = true;
      uris.splice(0).forEach(remove);
    },
  };
}

let made = 0;
/** A place of its own for every try, so closing an old one never deletes the file of the new one. */
export function fileFor(id: string, ending: string): File {
  const f = new File(Paths.cache, `material-${id}-${Date.now().toString(36)}${made++}.${ending}`);
  open.add(nameOf(f.uri));
  return f;
}

/** The app was closed by the phone while a file was open: what it left is deleted at the next start. */
export function sweepFiles(): void {
  try {
    for (const f of new Directory(Paths.cache).list()) {
      const name = nameOf(f.uri.replace(/\/$/, ""));
      if (/^(material-|pdfpages-)/.test(name) && !open.has(name)) remove(f.uri);
    }
  } catch {
    /* no folder to look in */
  }
}
