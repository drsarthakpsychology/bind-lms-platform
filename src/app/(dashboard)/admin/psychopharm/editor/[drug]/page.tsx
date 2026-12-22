import { notFound, redirect } from "next/navigation";
import { isSuperAdmin, requireAdmin } from "@/lib/auth/guards";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { drugFromSlug, drugDetail } from "@/lib/psychopharm/store";
import { EditorPane } from "@/components/psychopharm/editor-pane";
import type { MedicationDocument, MedicationDocumentRow } from "@/lib/psychopharm/document";
import { readFlags } from "@/lib/flags";
import { uiV2For } from "@/lib/ui/v2";
import { MedicineEditorV2 } from "../../../_v2/medicine-editor";

/** Plain labels for the document status enum (draft/in_review/verified/published). */
const STATUS_LABELS: Record<string, string> = {
  draft: "Draft",
  in_review: "In review",
  verified: "Verified",
  published: "Published",
};

/**
 * The two-pane medication editor (KMS). Left: live student preview. Right:
 * the editable section tree + source panel. One document, two feeds: the
 * preview is literally the student render.
 */
export default async function DrugEditorPage({ params }: { params: Promise<{ drug: string }> }) {
  // Defence in depth: layouts don't re-render on every navigation, so the page
  // re-checks admin itself before reading data.
  const me = await requireAdmin();
  if (!me) redirect("/dashboard");
  const { drug } = await params;
  const generic = drugFromSlug(drug);
  if (!generic) notFound();

  const supabase = await createClient();
  const { data: drugRow } = await supabase.from("psych_drugs").select("id").eq("generic_name", generic).maybeSingle();
  let doc: MedicationDocumentRow | null = null;
  if (drugRow) {
    const { data } = await supabase
      .from("medication_documents")
      .select("*")
      .eq("drug_id", drugRow.id)
      .maybeSingle();
    doc = (data as MedicationDocumentRow | null) ?? null;
  }

  const detail = drugDetail(generic);
  const initialDocument: MedicationDocument =
    doc?.document ??
    (detail
      ? { generic_name: generic, sections: [] }
      : { generic_name: generic, sections: [] });

  if (uiV2For(await readFlags(), me.role)) {
    return (
      <MedicineEditorV2
        drug={generic}
        drugId={drugRow?.id ?? ""}
        initialDocument={initialDocument}
        initialStatus={doc?.status ?? "draft"}
        canWrite={isSuperAdmin(me)}
      />
    );
  }

  return (
    <div className="flex h-[calc(100dvh-3rem)] flex-col">
      <div className="flex items-center justify-between border-b-2 border-border px-4 py-2">
        <div className="flex items-center gap-3">
          <Link href="/admin/psychopharm-review" className="text-caption text-muted-foreground hover:underline">
            ← Library
          </Link>
          <h1 className="text-h1 text-lg">{generic}</h1>
          <span className="text-caption text-muted-foreground">
            {doc ? STATUS_LABELS[doc.status] ?? doc.status : "No document yet"}
          </span>
        </div>
      </div>
      <EditorPane
        drug={generic}
        drugId={drugRow?.id ?? ""}
        initialDocument={initialDocument}
        initialStatus={doc?.status ?? "draft"}
        canWrite={isSuperAdmin(me)}
      />
    </div>
  );
}