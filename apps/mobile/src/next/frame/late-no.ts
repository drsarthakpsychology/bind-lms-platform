import { messageOf } from "@/api/errors";
import { onRefusedLater, type QueuedWrite } from "@/api/queued";
import { onUnsure, takeUnsure } from "@/api/resend";
import { onSignedOut, session } from "@/auth";
import { toast } from "@/lib/toast";
import { notSent } from "@/next/learn/ask";
import { askFor } from "@/next/learn/words";
import { draftKept } from "@/next/messages/act";
import { keepField } from "@/next/kit";

/**
 * What happened to something that was sent before the app was closed. No page waits for its answer any more, so it is
 * said here: when the server says no, and when nobody can know whether it arrived and it is not sent a second time.
 */

/** What it was, and where to look for it. */
export function whatWas(w: QueuedWrite): { what: string; look: string } {
  const p = w.path;
  if (p === "/doubts") return { what: "question", look: "Look in Doubts" };
  if (p === "/admin/messages") return { what: "message", look: "Look under Sent. If it is not there, begin a new message: your words are offered" };
  if (p.startsWith("/admin/doubts/")) return { what: "answer", look: "Look in Messages" };
  if (p.startsWith("/casebook/")) return { what: "case", look: "Look in the Casebook before you do it again" };
  if (p.startsWith("/lab/")) return { what: "experiment", look: "Look in the Lab before you do it again" };
  if (p.startsWith("/practise/records/")) return { what: "practice result", look: "Look in My progress before you do it again" };
  if (p === "/clinic/leave" || p === "/clinic/leave/early" || p === "/clinic/online") return { what: "request", look: "Look in My requests before you ask again" };
  if (p === "/clinic/reflections") return { what: "reflection", look: "Look in My cases" };
  if (p.startsWith("/clinic/")) return { what: "last tap", look: "Look on Today" };
  if (p === "/study/marks" || p === "/study/lines") return { what: "last note", look: "Look in Saved" };
  if (p === "/play/cases/mark") return { what: "place in a case", look: "Open the case and see where you are" };
  if (p === "/notifications/read-all") return { what: "read notices", look: "Some may show as new again" };
  return { what: "last change", look: "Look if it is there" };
}

/** The words of a message, or of an answer, go back to where they were typed. */
async function keepWords(w: QueuedWrite): Promise<void> {
  const b = (w.body ?? {}) as { title?: string; body?: string; text?: string; ids?: string[]; alsoEmail?: boolean; when?: string; askRead?: boolean; markAs?: string };
  if (w.path === "/doubts") return keepField(askFor(b.markAs === "complaint" ? "kavya" : undefined).keep, b.body || b.title || "");
  if (w.path === "/admin/messages") {
    // The people are chosen again: this is the one thing that must not be wrong.
    await draftKept.keepToo({ title: b.title ?? "", text: b.body ?? "", email: !!b.alsoEmail, tomorrow: b.when === "tomorrow_9", askRead: !!b.askRead });
    return;
  }
  const one = /^\/admin\/doubts\/([^/]+)\/reply$/.exec(w.path)?.[1];
  for (const id of one ? [decodeURIComponent(one)] : (b.ids ?? [])) if (b.text) for (const kind of ["doubt", "concern"]) await keepField(`answer:${kind}.${id}`, b.text);
}

onRefusedLater((w, e) => {
  const b = (w.body ?? {}) as { title?: string; body?: string; markAs?: string };
  if (w.path === "/doubts" && b.title) return void notSent(askFor(b.markAs === "complaint" ? "kavya" : undefined).keep, b.body || b.title, e);
  const is = whatWas(w);
  void keepWords(w);
  toast.show(`Your ${is.what} from before was not saved. ${messageOf(e)}`, 7000);
});

/** Only once the app is open: behind the PIN nobody reads it. */
function tellUnsure(): void {
  if (session.store.get().phase !== "ready") return;
  const list = takeUnsure();
  const known = list.map(whatWas);
  list.forEach((w) => void keepWords(w));
  if (!known.length) return;
  const looks = [...new Set(known.map((x) => x.look))];
  toast.show(known.length === 1 ? `The app was closed before we heard if your ${known[0]!.what} was saved. ${looks[0]}.` : `The app was closed before we heard if ${known.length} things were saved. ${looks.join(". ")}.`, 9000);
}
onUnsure(tellUnsure);
session.store.subscribe(tellUnsure);
onSignedOut(() => void takeUnsure());
