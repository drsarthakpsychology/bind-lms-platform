import { can, type Design, type DesignPart } from "@/next/api/messages";
import { prefs } from "@/lib/storage";
import { createStore } from "@/lib/store";

/** The designed email he is making. Kept on the phone, so a call or a closed app loses nothing. `chosen`: the message being written uses it. */
export const designStore = createStore<{ design: Design; chosen: boolean; tested: string | null }>({ design: { subject: "", parts: [] }, chosen: false, tested: null });
const KEY = "vibha.next.design";
let read = false;
export function readDesign(): void {
  if (read) return;
  read = true;
  void prefs
    .get(KEY)
    .then((t) => {
      const d = JSON.parse(t ?? "null") as Design | null;
      const now = designStore.get().design;
      if (d && Array.isArray(d.parts) && !now.subject && !now.parts.length) designStore.set({ design: d });
    })
    .catch(() => undefined);
}
export function setDesign(design: Design): void {
  designStore.set({ design });
  void prefs.set(KEY, JSON.stringify(design)).catch(() => undefined);
}

let n = 0;
export const partId = () => `p${Date.now().toString(36)}${(n += 1)}`;
export const newPart = (kind: DesignPart["kind"]): DesignPart => {
  const id = partId();
  switch (kind) {
    case "picture":
      return { id, kind, uri: null, words: "" };
    case "button":
      return { id, kind, text: "", link: "https://" };
    case "facts":
      return { id, kind, rows: [{ name: "Day", value: "" }, { name: "Time", value: "" }, { name: "Where", value: "" }] };
    case "line":
      return { id, kind };
    default:
      return { id, kind, text: "" };
  }
};
export function movePart(d: Design, id: string, by: -1 | 1): Design {
  const i = d.parts.findIndex((p) => p.id === id);
  const j = i + by;
  if (i < 0 || j < 0 || j >= d.parts.length) return d;
  const parts = [...d.parts];
  [parts[i], parts[j]] = [parts[j]!, parts[i]!];
  return { ...d, parts };
}
export const savePart = (d: Design, part: DesignPart): Design => ({ ...d, parts: d.parts.some((p) => p.id === part.id) ? d.parts.map((p) => (p.id === part.id ? part : p)) : [...d.parts, part] });
export const dropPart = (d: Design, id: string): Design => ({ ...d, parts: d.parts.filter((p) => p.id !== id) });

/** Three emails to begin with. */
export const STARTS: { title: string; sub: string; make: () => Design }[] = [
  {
    title: "Good news",
    sub: "Heading, text, days and a button",
    make: () => ({ subject: "", parts: [{ ...newPart("heading"), text: "Good news, {first_name}" } as DesignPart, { ...newPart("text"), text: "" } as DesignPart, newPart("facts"), newPart("button")] }),
  },
  { title: "An invitation", sub: `${can.pictures ? "Picture, heading" : "Heading"}, days and a button`, make: () => ({ subject: "", parts: [...(can.pictures ? [newPart("picture")] : []), { ...newPart("heading"), text: "Come and join us" } as DesignPart, newPart("facts"), newPart("button")] }) },
  { title: "A letter", sub: "Only a heading and text", make: () => ({ subject: "", parts: [{ ...newPart("heading"), text: "Dear {first_name}" } as DesignPart, newPart("text")] }) },
];
