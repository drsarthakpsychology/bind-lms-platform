/**
 * A Quick reference disorder card in the Quick Note layout, so the 47
 * disorders without a typed note read like the 35 that have one. The order a
 * student needs: one line and a patient, how you know it, what it is mistaken
 * for, what helps and your part, then the background. Pure.
 */
import type { DisorderRef } from "@/lib/reference/disorders";
import { REFERENCE_BASE } from "@/lib/reference/href";
import { noteById } from "@/lib/learn/notes";
import { REPLACED_SLUGS } from "./index";
import { FOR_LEARNING_LINE, TYPE_LABEL } from "./types";
import type { QuickNoteView, QuickSection } from "./view-types";

const plain = (s: string) => s.replace(/\*([^*]+)\*/g, "$1");

export function disorderView(d: DisorderRef): QuickNoteView {
  const deep = d.deep;
  const list = (id: string, title: string, bullets: string[] | undefined): QuickSection | null => (bullets?.length ? { id, title, bullets: bullets.map(plain) } : null);
  const background = [
    { label: "How common", value: deep?.epidemiology ?? "" },
    { label: "Course", value: deep?.course ?? "" },
    { label: "Outlook", value: deep?.prognosis ?? "" },
  ].filter((p) => p.value);
  const sections = [
    list("a-case", "A case", deep?.case ? [deep.case] : undefined),
    list("what-you-see", "What you see", d.features),
    list("needed", "Needed for the diagnosis", d.criteria),
    d.lookAlikes.length
      ? {
          id: "look-alikes",
          title: "Look-alikes, and how to tell",
          pairs: d.lookAlikes.map((l) => {
            const noteId = l.slug ? REPLACED_SLUGS.get(l.slug) : undefined;
            return { label: l.name, value: plain(l.tell), ...(noteId ? { noteId } : l.slug ? { href: `${REFERENCE_BASE}/${l.slug}` } : {}) };
          }),
        }
      : null,
    list("assessing-it", "Assessing it", deep?.assessment),
    list("treatment", "First-line treatment", d.firstLine),
    list("your-part", "The psychologist's part", deep?.psychologist),
    background.length ? { id: "more", title: "More", pairs: background } : null,
  ].filter((s): s is QuickSection => !!s);
  const note = d.noteId ? noteById(d.noteId) : undefined;
  return {
    id: `ref:${d.slug}`,
    type: "criteria",
    typeLabel: TYPE_LABEL.criteria,
    title: d.name,
    aka: d.aka ?? [],
    oneLine: plain(d.core),
    topic: "body",
    topicLabel: d.chapter,
    facts: [{ label: "Duration", value: d.duration }, ...(d.aka?.length ? [{ label: "Also called", value: d.aka.join(", ") }] : [])],
    sections,
    alert: null,
    deeper: note ? [{ label: `Summary: ${note.title}`, meta: note.tagline, href: `/study/notes/${note.id}`, target: { screen: "studyNote", noteId: note.id, web: `/study/notes/${note.id}` } }] : [],
    practise: [],
    sourceLine: null,
    careLine: d.firstLine.length ? FOR_LEARNING_LINE : null,
  };
}
