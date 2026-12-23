import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { MEDS, medById } from "@/lib/meds";
import { classHref, classOf } from "@/lib/meds/classes";
import { medicineSections } from "@/lib/meds/page";
import { medForSlug } from "@/lib/meds/slug";
import { MedicinePage as MedicinePageView } from "@/components/play/medicine-page";
import { mechanismOf } from "@/lib/meds/mechanisms";
import { halfLifeOf, medVisuals } from "@/lib/meds/visuals";
import { medicineStudyLink } from "@/lib/meds/study-access";

export function generateStaticParams() {
  return MEDS.map((m) => ({ id: m.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return { title: medById(id)?.name ?? "Medicine" };
}

/** One medicine: what a psychology student needs first, doses last (src/lib/meds/page.ts). */
export default async function MedicinePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const med = medById(id);
  if (!med) {
    const other = medForSlug(id); // an old or differently written name
    if (other) redirect(`/practice/medicines/${other.id}`);
    notFound();
  }
  const related = med.related.map(medById).filter((m): m is NonNullable<typeof m> => Boolean(m)).map((m) => ({ id: m.id, name: m.name, cls: m.cls }));
  const family = classOf(med.id);
  const study = await medicineStudyLink(med);
  return (
    <MedicinePageView
      med={{ id: med.id, name: med.name, group: med.group, cls: med.cls, brands: med.brands }}
      sections={medicineSections(med, mechanismOf(med.id), medVisuals(med.id), halfLifeOf(med.id))}
      family={family ? { href: classHref(family.id), name: family.name } : null}
      related={related}
      study={study ? { href: study.href, title: study.title } : null}
    />
  );
}
