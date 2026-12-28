import { DISORDERS, MEDICINES, MODULES, THERAPIES } from "@/components/home/content";
import { questionGroups } from "@/components/front/questions";
import { LEARN } from "@/components/front/groups";
import { slugOf } from "@/components/front/slug";
import type { FrontView } from "./facts";

export type Found = { id?: string; q: string; a: string; say?: string; go?: { href: string; label: string } };
const plain = (x: string) => x.replace(/ & /g, " and ");

/** Everything the search knows: every question, and the names in the syllabus with the place where they stand. */
export function searchList(v: FrontView): Found[] {
  const at = (hash: string, label = "Open it in the syllabus") => ({ href: `/syllabus#${hash}`, label });
  return [
    ...questionGroups(v).flatMap((g) => g.items),
    ...LEARN.map((g) => ({ q: g.title, a: g.line, say: `learn ${g.subs.map((x) => x.name).join(" ")}`, go: at(g.id) })),
    ...DISORDERS.map((d) => ({ q: plain(d.name), a: d.looks, say: "disorder illness", go: at(slugOf(d.name)) })),
    ...MEDICINES.map((m) => ({ q: m.group, a: `Common names: ${m.names}. You learn what to watch for. You do not prescribe.`, say: "medicine drug", go: at(slugOf(m.group)) })),
    ...THERAPIES.map((t) => ({ q: t.name, a: t.text, say: "therapy", go: at("modules", "See the modules") })),
    ...MODULES.map((m) => ({ q: `Module ${Number(m.n)}: ${plain(m.title.replace(" (throughout)", ""))}`, a: `${m.text.split(/\s*\u00b7\s*/).join(", ")}.`, say: "module", go: at(`module-${Number(m.n)}`) })),
  ];
}
