import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CLASSES, classById, classPage } from "@/lib/meds/classes";
import { studyLinkFor } from "@/lib/meds/study-access";
import { MedicineClassView } from "@/components/play/medicine-class";

export function generateStaticParams() {
  return CLASSES.map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return { title: classById(id)?.name ?? "Medicines" };
}

/** One family of medicines (SSRIs and SNRIs, antipsychotics, ...): src/lib/meds/classes.ts. */
export default async function MedicineClassPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = classById(id);
  const page = classPage(id);
  if (!c || !page) notFound();
  const study = await studyLinkFor(c.study);
  return <MedicineClassView page={page} study={study ? { href: study.href, title: study.title } : null} />;
}
