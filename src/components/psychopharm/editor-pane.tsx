"use client";

import * as React from "react";
import { DocumentView } from "./document-view";
import { SourcePanel } from "./source-panel";
import { SegmentedControl } from "@/components/ui/segmented-control";
import type { MedicationDocument, MedBlock, SourceRef } from "@/lib/psychopharm/document";

/** The editor's state and actions (old and new design share it). */
export function useMedicineEditor({
  drug,
  drugId,
  initialDocument,
  initialStatus,
}: {
  drug: string;
  drugId: string;
  initialDocument: MedicationDocument;
  initialStatus: string;
}) {
  const [document, setDocument] = React.useState<MedicationDocument>(initialDocument);
  const [status, setStatus] = React.useState(initialStatus);
  const [busy, setBusy] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);
  const [errors, setErrors] = React.useState<string[]>([]);
  const [reason, setReason] = React.useState("");
  const [activeBlock, setActiveBlock] = React.useState<MedBlock | null>(null);
  const [savedAt, setSavedAt] = React.useState<number | null>(null);
  const [register, setRegister] = React.useState<"student" | "clinician">("student");

  const setDoc = React.useCallback((fn: (d: MedicationDocument) => MedicationDocument) => {
    setDocument(fn);
  }, []);

  function editBlock(block: MedBlock, value: string) {
    setDoc((d) => ({
      ...d,
      sections: d.sections.map((s) => ({
        ...s,
        blocks: s.blocks.map((b) => (b.id === block.id ? { ...b, value } : b)),
      })),
    }));
  }

  function addBlock(sectionId: string) {
    setDoc((d) => ({
      ...d,
      sections: d.sections.map((s) =>
        s.id === sectionId
          ? { ...s, blocks: [...s.blocks, { id: crypto.randomUUID(), type: "note", value: "", order: s.blocks.length + 1, sources: [] }] }
          : s,
      ),
    }));
  }

  function removeBlock(blockId: string) {
    setDoc((d) => ({
      ...d,
      sections: d.sections.map((s) => ({ ...s, blocks: s.blocks.filter((b) => b.id !== blockId) })),
    }));
  }

  function addSection() {
    setDoc((d) => ({
      ...d,
      sections: [...d.sections, { id: crypto.randomUUID(), title: "New section", blocks: [] }],
    }));
  }

  // Autosave: every document change writes a draft (no separate "save" step).
  const saveDraft = React.useCallback(async () => {
    setBusy("save");
    setNotice(null);
    try {
      const res = await fetch("/api/psychopharm/document", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ drug, document, reason: reason || "autosave" }),
      });
      const data = await res.json();
      if (!res.ok) { setNotice(`Save failed: ${data.error ?? "error"}`); return; }
      setStatus(data.status);
      setSavedAt(Date.now());
    } catch {
      // Network throw (offline / server down): surface it instead of an
      // unhandled rejection (T50). The draft stays in state.
      setNotice("Autosave failed: check your connection. Your draft is still here.");
    } finally { setBusy(null); }
  }, [drug, document, reason]);

  // Only a real change to the document saves. Opening the page (an effect that
  // runs twice in development), or typing the publish reason (which remakes
  // saveDraft), must not write a draft of an unchanged document.
  const lastSaved = React.useRef<string | null>(null);
  React.useEffect(() => {
    const json = JSON.stringify(document);
    if (lastSaved.current === null) { lastSaved.current = json; return; }
    if (json === lastSaved.current) return;
    const t = setTimeout(() => { lastSaved.current = json; void saveDraft(); }, 800);
    return () => clearTimeout(t);
  }, [document, saveDraft]);

  async function publish() {
    setBusy("publish");
    setNotice(null);
    setErrors([]);
    try {
      const res = await fetch("/api/psychopharm/document/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ drug_id: drugId, reason }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.errors?.length) setErrors(data.errors);
        else setNotice(data.error ?? "publish failed");
        return;
      }
      setStatus("published");
      setNotice("Published: students can now see this page.");
    } catch {
      setNotice("Publish failed: check your connection and try again.");
    } finally { setBusy(null); }
  }

  function setSources(blockId: string, sources: SourceRef[]) {
    setDoc((d) => ({
      ...d,
      sections: d.sections.map((s) => ({
        ...s,
        blocks: s.blocks.map((b) => (b.id === blockId ? { ...b, sources } : b)),
      })),
    }));
    setActiveBlock((b) => (b && b.id === blockId ? { ...b, sources } : b));
  }

  return {
    document, status, published: status === "published", busy, notice, errors, reason, setReason,
    activeBlock, setActiveBlock, savedAt, register, setRegister,
    editBlock, addBlock, removeBlock, addSection, publish, setSources,
  };
}

/**
 * The medication editor: the page IS the form.
 *
 * Renders the exact student document, but editable inline. Every text element
 * can be clicked to edit, each item has controls (edit / source / remove), and
 * each section has an "+ Add" button. Autosaves drafts; a single clearly
 * separated Publish button makes the change student-visible.
 */
export function EditorPane(props: {
  drug: string;
  drugId: string;
  initialDocument: MedicationDocument;
  initialStatus: string;
  /** False for a View Admin: the editor is read-only (no edit, no publish). */
  canWrite?: boolean;
}) {
  const canWrite = props.canWrite ?? true;
  const { document, published, busy, notice, errors, reason, setReason, activeBlock, setActiveBlock, savedAt, register, setRegister, editBlock, addBlock, removeBlock, addSection, publish, setSources } = useMedicineEditor(props);


  return (
    <div className="flex flex-1 flex-col overflow-hidden lg:flex-row">
      {/* The document itself: the edit surface. */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-3xl">
          <div className="mb-4 rounded-md border-2 border-border p-3">
            <p className="text-caption font-semibold uppercase text-muted-foreground">Preview</p>
            <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
              <p className="text-caption text-muted-foreground">
                {register === "student"
                  ? "Student view: plain language, what students read."
                  : "Clinical view: technical detail with source citations."}
              </p>
              <SegmentedControl
                value={register}
                onValueChange={(v) => setRegister(v)}
                label="Preview audience"
                options={[
                  { value: "student", label: "Student view" },
                  { value: "clinician", label: "Clinical view" },
                ]}
              />
            </div>
          </div>
          <DocumentView
            document={document}
            register={register}
            editable={canWrite}
            onEdit={editBlock}
            onAddBlock={addBlock}
            onRemoveBlock={removeBlock}
            onSource={(block) => setActiveBlock(block)}
          />
          {canWrite ? (
            <button
              type="button"
              onClick={addSection}
              className="mt-6 w-full rounded-md border-2 border-dashed border-border px-3 py-3 text-sm text-muted-foreground hover:bg-accent"
            >
              + Add section
            </button>
          ) : null}
        </div>
      </div>

      {/* Right rail: status, publish, selected source. Stacks below the
          document on mobile (T32). */}
      <div className="w-full shrink-0 overflow-y-auto border-t-2 border-border p-4 lg:w-80 lg:border-l-2 lg:border-t-0">
        <div className="rounded-md border-2 border-border p-3">
          <div className="flex items-center justify-between">
            <span className="text-caption font-semibold uppercase text-muted-foreground">Status</span>
            <span className={`text-caption font-semibold ${published ? "text-status-success-fg" : "text-status-pending-fg"}`}>
              {published ? "Published" : "Draft"}
            </span>
          </div>
          <p className="mt-1 text-caption text-muted-foreground">
            {published
              ? "Visible to students."
              : "Not yet visible to students. Click Publish when ready."}
          </p>
          {savedAt ? (
            <p className="mt-1 text-caption text-muted-foreground">Auto-saved {new Date(savedAt).toLocaleTimeString()}.</p>
          ) : null}
        </div>

        <div className="mt-3 rounded-md border-2 border-border p-3">
          {canWrite ? (
            <>
              <input aria-label="Change note"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Change note (optional)…"
                className="mb-2 w-full rounded-md border-2 border-border px-2 py-1 text-sm"
              />
              <button
                type="button"
                onClick={publish}
                disabled={busy !== null}
                className="w-full rounded-md border-2 border-foreground bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground"
              >
                {busy === "publish" ? "Publishing…" : published ? "Republish changes" : "Publish to students"}
              </button>
              {notice ? <p className="mt-2 text-caption">{notice}</p> : null}
              {errors.length ? (
                <ul className="mt-2 list-disc pl-5 text-caption text-destructive">
                  {errors.map((e, i) => <li key={i}>{e}</li>)}
                </ul>
              ) : null}
            </>
          ) : (
            <p className="text-caption text-muted-foreground">You have view-only access. Ask a Super Admin to make changes.</p>
          )}
        </div>

        {/* Selected block source panel */}
        {activeBlock ? (
          <div className="mt-3">
            <SourcePanel
              block={activeBlock}
              onChange={(sources) => setSources(activeBlock.id, sources)}
            />
          </div>
        ) : null}

        <p className="mt-4 text-caption text-muted-foreground">
          Click any text to edit it. Changes save automatically as a draft.
          Publish when the page is ready for students.
        </p>
      </div>
    </div>
  );
}