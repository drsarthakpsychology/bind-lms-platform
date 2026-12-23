/**
 * A course's files and links on the phone (the website's course Materials):
 * add a PDF, audio or image (sent straight to storage, never through the
 * website), add a link, rename, change the order, replace a file, remove one.
 * Every change shows Undo instead of asking first; a removal waits a few
 * seconds before it happens, so Undo can stop it. A View Admin reads only.
 */
import { ArrowDown, ArrowUp, FileText, Link2 } from "lucide-react-native";
import * as React from "react";
import { View } from "react-native";

import { Button, Field, Row, RowsSkeleton, Sheet, T } from "@/ds";
import { haptic } from "@/lib/haptics";
import { space, useTheme } from "@/theme";
import { useAdminAction } from "../api";
import type { CourseMaterialRow, CourseMaterialsData } from "../contract";
import { Loaded, Meter, MoreRows, Notice, Quiet, SmallButton } from "../kit";
import type { CancelBox } from "../lecture-upload";
import { fileProblem, fileSizeWords, linkProblem, pickMaterialFile, replaceMaterial, uploadMaterial, wasCancelled, type PickedFile } from "../material-upload";
import { opsCalls, useCourseMaterials } from "../ops";
import { useAdminRole } from "../role";

/** `key`: the removal it belongs to, so a file's Undo goes once the file is really gone. */
type Undo = { line: string; undo: () => Promise<unknown>; key?: string };
/** How long a removal waits for Undo before it happens. */
export const REMOVE_AFTER_MS = 6000;

const KIND_WORD: Record<CourseMaterialRow["kind"], string> = { document: "PDF", slides: "Slides", audio: "Audio", image: "Image", link: "Link" };

/** The line under a file's name. Pure, so it is tested. */
export function materialMeta(m: CourseMaterialRow): string {
  if (m.status === "pending") return "Still arriving. Pull down to refresh.";
  if (m.status === "failed") return "The file did not arrive. Replace it or remove it.";
  if (m.kind === "link") return m.url ?? "Link";
  return [m.format ? m.format.toUpperCase() : KIND_WORD[m.kind], fileSizeWords(m.sizeBytes)].filter(Boolean).join(" · ");
}

/** The list with one item moved one place up or down. Pure. */
export function stepItem(ids: readonly string[], id: string, dir: "up" | "down"): string[] {
  const i = ids.indexOf(id);
  const j = dir === "up" ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= ids.length) return [...ids];
  const out = [...ids];
  [out[i], out[j]] = [out[j]!, out[i]!];
  return out;
}

type Phase = { at: "idle" } | { at: "sending"; name: string; share: number } | { at: "failed"; line: string };

/** Pick a file and send it, with a bar, Cancel, and Try again. `send` does the server steps. */
function FileSender({ data, label, send, onSent, testID }: { data: CourseMaterialsData; label: string; send: (f: PickedFile, onShare: (s: number) => void, box: CancelBox) => Promise<void>; onSent: (f: PickedFile) => void; testID: string }) {
  const c = useTheme();
  const [phase, setPhase] = React.useState<Phase>({ at: "idle" });
  const box = React.useRef<CancelBox>({ cancelled: false, stop: null });
  React.useEffect(
    () => () => {
      box.current.cancelled = true;
      box.current.stop?.();
    },
    [],
  );
  const go = async () => {
    const f = await pickMaterialFile(data.accept);
    if (!f) return;
    if ("error" in f) return setPhase({ at: "failed", line: f.error });
    const problem = fileProblem(f, data.accept, data.maxBytes);
    if (problem) return setPhase({ at: "failed", line: problem });
    box.current = { cancelled: false, stop: null };
    setPhase({ at: "sending", name: f.name, share: 0 });
    try {
      await send(f, (share) => setPhase((p) => (p.at === "sending" && share > p.share ? { ...p, share } : p)), box.current);
      haptic.success();
      setPhase({ at: "idle" });
      onSent(f);
    } catch (e) {
      if (wasCancelled(e)) return setPhase({ at: "idle" });
      haptic.warn();
      setPhase({ at: "failed", line: e instanceof Error && e.message ? e.message : "The file did not send. Press Try again." });
    }
  };
  const cancel = () => {
    box.current.cancelled = true;
    box.current.stop?.();
  };
  if (phase.at === "sending")
    return (
      <View style={{ gap: space[2] }} testID={`${testID}-sending`}>
        <T v="small" numberOfLines={1}>{`Sending ${phase.name}`}</T>
        <Meter pct={phase.share * 100} label={`${Math.round(phase.share * 100)}%`} />
        <Button kind="text" label="Cancel" onPress={cancel} testID={`${testID}-cancel`} />
      </View>
    );
  return (
    <View style={{ gap: space[2] }}>
      {phase.at === "failed" ? (
        <Notice tone="warn" testID={`${testID}-error`}>
          {phase.line}
        </Notice>
      ) : null}
      <Button kind="quiet" label={phase.at === "failed" ? "Try again" : label} icon={<FileText size={18} color={c.ink} />} onPress={() => go()} testID={`${testID}-pick`} />
    </View>
  );
}

function LinkForm({ courseId, onAdded }: { courseId: string; onAdded: (id: string, title: string) => void }) {
  const c = useTheme();
  const { run, busy } = useAdminAction();
  const [open, setOpen] = React.useState(false);
  const [title, setTitle] = React.useState("");
  const [url, setUrl] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  if (!open) return <Button kind="quiet" label="Add a link" icon={<Link2 size={18} color={c.ink} />} onPress={() => setOpen(true)} testID="files-link-open" />;
  const save = async () => {
    const p = linkProblem(title, url);
    if (p) return setError(p);
    setError(null);
    const r = (await run("course", () => opsCalls.materialStep(courseId, { step: "link", title: title.trim(), url: url.trim() }), { tag: "files-link" })) as { id?: unknown } | undefined;
    if (r) {
      onAdded(typeof r.id === "string" ? r.id : "", title.trim());
      setTitle("");
      setUrl("");
      setOpen(false);
    }
  };
  return (
    <View style={{ gap: space[3] }} testID="files-link-form">
      <Field label="Name" value={title} onChangeText={setTitle} maxLength={200} testID="files-link-title" />
      <Field label="Web address" value={url} onChangeText={setUrl} autoCapitalize="none" autoCorrect={false} keyboardType="url" maxLength={2000} placeholder="https://" testID="files-link-url" />
      {error ? (
        <Notice tone="warn" testID="files-link-error">
          {error}
        </Notice>
      ) : null}
      <Button label="Save link" busy={busy === "files-link"} onPress={() => save()} testID="files-link-save" />
      <Button kind="text" label="Close" onPress={() => setOpen(false)} />
    </View>
  );
}

function ItemView({ courseId, item, data, onBack, onUndo, onRemove }: { courseId: string; item: CourseMaterialRow; data: CourseMaterialsData; onBack: () => void; onUndo: (u: Undo) => void; onRemove: (m: CourseMaterialRow) => void }) {
  const { viewOnly } = useAdminRole();
  const { run, busy } = useAdminAction();
  const [title, setTitle] = React.useState(item.title);
  const [error, setError] = React.useState<string | null>(null);
  const [replaced, setReplaced] = React.useState<string | null>(null);
  const rename = async () => {
    const t = title.trim();
    if (!t) return setError("Give it a name.");
    setError(null);
    const before = item.title;
    const r = await run("course", () => opsCalls.materialStep(courseId, { step: "rename", materialId: item.id, title: t }), { tag: "files-rename" });
    if (r) onUndo({ line: `Renamed to ${t}`, undo: () => opsCalls.materialStep(courseId, { step: "rename", materialId: item.id, title: before }) });
  };
  return (
    <View style={{ gap: space[4] }} testID="files-item">
      <View>
        <T v="h3">{item.title}</T>
        <T v="small" tone="muted">
          {materialMeta(item)}
        </T>
      </View>
      {viewOnly ? null : (
        <>
          <Field label="Name" value={title} onChangeText={setTitle} error={error} maxLength={200} testID="files-item-title" />
          <Button kind="quiet" label={title.trim() !== item.title ? "Save name" : "No changes"} disabled={title.trim() === item.title} busy={busy === "files-rename"} onPress={() => rename()} testID="files-item-rename" />
          {item.kind !== "link" ? (
            <>
              {replaced ? <Notice testID="files-item-replaced">{`Replaced with ${replaced}.`}</Notice> : null}
              <FileSender
                data={data}
                label="Replace the file"
                send={(f, onShare, box) => replaceMaterial((b) => opsCalls.materialStep(courseId, b), item.id, f, onShare, box)}
                onSent={(f) => setReplaced(f.name)}
                testID="files-replace"
              />
            </>
          ) : null}
          <MoreRows items={[{ label: "Remove", meta: "Students stop seeing it. You can undo it right after.", danger: true, onPress: () => onRemove(item), testID: "files-item-remove" }]} testID="files-item-more" />
        </>
      )}
      <Button kind="text" full label="Back to all files" onPress={onBack} testID="files-item-back" />
    </View>
  );
}

export function CourseFilesSheet({ courseId, title, onClose }: { courseId: string | null; title: string; onClose: () => void }) {
  const c = useTheme();
  const q = useCourseMaterials(courseId);
  const { viewOnly } = useAdminRole();
  const { run, busy } = useAdminAction();
  const [openId, setOpenId] = React.useState<string | null>(null);
  const [ordering, setOrdering] = React.useState(false);
  const [undo, setUndo] = React.useState<Undo | null>(null);
  const [gone, setGone] = React.useState<Set<string>>(new Set());
  const [forId, setForId] = React.useState<string | null>(null);
  /** Removals waiting for their Undo time: id to its timer and the call that removes it. */
  const waiting = React.useRef(new Map<string, { timer: ReturnType<typeof setTimeout>; go: () => void }>());

  // Closing the sheet or leaving the screen: what was waiting is removed now.
  React.useEffect(() => {
    const w = waiting.current;
    return () => {
      for (const x of w.values()) {
        clearTimeout(x.timer);
        x.go();
      }
      w.clear();
    };
  }, [courseId]);

  if (courseId !== forId) {
    setForId(courseId);
    setOpenId(null);
    setOrdering(false);
    setUndo(null);
    setGone(new Set());
  }
  if (!courseId) return <Sheet open={false} onClose={onClose} />;

  const doUndo = async () => {
    const u = undo;
    if (!u) return;
    setUndo(null);
    await run("course", u.undo, { done: "Undone", tag: "files-undo" });
  };
  const remove = (m: CourseMaterialRow) => {
    setOpenId(null);
    setGone((s) => new Set(s).add(m.id));
    const go = () => {
      waiting.current.delete(m.id);
      // A removed file cannot come back: its Undo goes. A link can be made again, so its Undo stays.
      if (m.kind !== "link") setUndo((u) => (u?.key === m.id ? null : u));
      void run("course", () => opsCalls.materialStep(courseId, { step: "remove", materialId: m.id }), { tag: `remove-${m.id}` }).then((r) => {
        if (!r)
          setGone((s) => {
            const n = new Set(s);
            n.delete(m.id);
            return n;
          });
      });
    };
    const timer = setTimeout(go, REMOVE_AFTER_MS);
    waiting.current.set(m.id, { timer, go });
    setUndo({
      key: m.id,
      line: `${m.title} removed`,
      undo: async () => {
        const w = waiting.current.get(m.id);
        if (w) {
          clearTimeout(w.timer);
          waiting.current.delete(m.id);
        } else if (m.kind === "link" && m.url) {
          // Already gone from the course: a link can be made again as it was.
          await opsCalls.materialStep(courseId, { step: "link", title: m.title, url: m.url });
        }
        setGone((s) => {
          const n = new Set(s);
          n.delete(m.id);
          return n;
        });
      },
    });
  };
  const move = async (ids: string[], id: string, dir: "up" | "down") => {
    const after = stepItem(ids, id, dir);
    if (after.join() === ids.join()) return;
    const r = await run("course", () => opsCalls.materialStep(courseId, { step: "order", ids: after }), { tag: `order-${id}` });
    if (r) setUndo({ line: "Order changed", undo: () => opsCalls.materialStep(courseId, { step: "order", ids }) });
  };
  return (
    <Sheet open onClose={onClose} title={`Files for ${title}`} testID="files-sheet">
      <Loaded q={q} what="files" skeleton={<RowsSkeleton rows={4} />}>
        {(d) => {
          if (!d) return <Notice testID="files-old-server">Update the website to manage course files from the app.</Notice>;
          const items = d.items.filter((m) => !gone.has(m.id));
          const ids = items.map((m) => m.id);
          const item = items.find((m) => m.id === openId) ?? null;
          return (
            <View style={{ gap: space[4] }}>
              {undo ? (
                <Notice testID="files-undo" action={<Button kind="text" label="Undo" onPress={() => void doUndo()} testID="files-undo-go" />}>
                  {undo.line}
                </Notice>
              ) : null}
              {item ? (
                <ItemView key={item.id} courseId={courseId} item={item} data={d} onBack={() => setOpenId(null)} onUndo={setUndo} onRemove={remove} />
              ) : (
                <>
                  {items.length ? (
                    ordering ? (
                      <View style={{ gap: space[2] }}>
                        {items.map((m, i) => (
                          <View key={m.id} style={{ flexDirection: "row", alignItems: "center", gap: space[2] }} testID={`files-order-${m.id}`}>
                            <View style={{ flex: 1, minWidth: 0 }}>
                              <T v="small" numberOfLines={2}>
                                {m.title}
                              </T>
                            </View>
                            <SmallButton label="Up" icon={<ArrowUp size={16} color={c.ink} />} busy={busy === `order-${m.id}`} onPress={() => (i === 0 ? undefined : move(ids, m.id, "up"))} testID={`files-up-${m.id}`} />
                            <SmallButton label="Down" icon={<ArrowDown size={16} color={c.ink} />} busy={busy === `order-${m.id}`} onPress={() => (i === items.length - 1 ? undefined : move(ids, m.id, "down"))} testID={`files-down-${m.id}`} />
                          </View>
                        ))}
                        <Button kind="text" label="Done" onPress={() => setOrdering(false)} testID="files-order-done" />
                      </View>
                    ) : (
                      <View style={{ gap: space[2] }}>
                        {items.map((m) => (
                          <Row key={m.id} title={m.title} meta={materialMeta(m)} chevron onPress={() => setOpenId(m.id)} testID={`files-${m.id}`} />
                        ))}
                        {items.length > 1 && !viewOnly ? <Button kind="text" label="Change the order" onPress={() => setOrdering(true)} testID="files-order" /> : null}
                      </View>
                    )
                  ) : (
                    <Quiet>No files or links in this course yet.</Quiet>
                  )}
                  {viewOnly || ordering ? null : (
                    <>
                      <FileSender
                        data={d}
                        label="Add a file"
                        send={async (f, onShare, box) => {
                          const id = await uploadMaterial((b) => opsCalls.materialStep(courseId, b), f, onShare, box);
                          setUndo({ line: `${f.name} added`, undo: () => opsCalls.materialStep(courseId, { step: "remove", materialId: id }) });
                          void q.refetch();
                        }}
                        onSent={() => undefined}
                        testID="files-add"
                      />
                      <T v="small" tone="muted">{`${d.accept.map((x) => x.toUpperCase()).join(", ")}. Up to ${Math.round(d.maxBytes / (1024 * 1024))} MB.`}</T>
                      <LinkForm courseId={courseId} onAdded={(id, t) => (id ? setUndo({ line: `${t} added`, undo: () => opsCalls.materialStep(courseId, { step: "remove", materialId: id }) }) : undefined)} />
                    </>
                  )}
                </>
              )}
              <Button kind="text" full label="Close" onPress={onClose} />
            </View>
          );
        }}
      </Loaded>
    </Sheet>
  );
}
