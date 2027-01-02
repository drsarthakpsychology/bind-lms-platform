import { useLocalSearchParams } from "expo-router";
import * as React from "react";

import type { AdminLessonCourse, CourseMaterialRow, CoursePersonRow } from "@/admin/contract";
import { fileSizeWords, linkProblem, pickMaterialFile, replaceMaterial, uploadMaterial } from "@/admin/material-upload";
import { courseTitleProblem, useCourseMaterials, useCoursePeople } from "@/admin/ops";
import { lectureCalls, useDeleteWarning, useLectures } from "@/next/api/teaching";
import { Avatar, Badge, Beside, Button, Card, confirmed, Empty, ErrorBox, Field, goBack, Group, Lines, Load, Notice, open, Options, Panel, Quiet, Round, Row, Rows, say, Screen, Search, Skeleton, Stack, T, Tabs, Tick, type IconName } from "@/next/kit";
import { attempt, quietly, useMay } from "./shared";
import { plural } from "./words";

const ICON: Record<CourseMaterialRow["kind"], IconName> = { document: "paper", slides: "paper", audio: "mic", image: "photo", link: "link" };
type Pane = null | "more" | "name" | "link" | "file" | "person" | "delete";

/** T11. One course: name, files, people, open or draft. */
export function CoursePage() {
  const id = String(useLocalSearchParams<{ id: string }>().id ?? "");
  const q = useLectures();
  const c = q.data?.courses.find((x) => x.id === id);
  if (!c)
    return (
      <Screen title="Course" back="/admin/lectures">
        {q.data ? <ErrorBox what="this course. It may be deleted" /> : <Load q={q} skeleton={<Skeleton kind="rows" n={5} />} what="the course">{() => null}</Load>}
      </Screen>
    );
  return <One key={id} c={c} refresh={() => q.refetch()} />;
}

function One({ c, refresh }: { c: AdminLessonCourse; refresh: () => unknown }) {
  const { may, line } = useMay();
  const files = useCourseMaterials(c.id);
  const people = useCoursePeople(c.id);
  const [tab, setTab] = React.useState("files");
  const [pane, setPane] = React.useState<Pane>(null);
  const [file, setFile] = React.useState<CourseMaterialRow | null>(null);
  const [person, setPerson] = React.useState<CoursePersonRow | null>(null);
  const [find, setFind] = React.useState("");
  const [adding, setAdding] = React.useState<string[] | null>(null);
  const [share, setShare] = React.useState<number | null>(null);
  const items = files.data?.items ?? [];
  const inIt = (people.data?.people ?? []).filter((p) => p.enrolled);
  const out = (people.data?.people ?? []).filter((p) => !p.enrolled);
  const needle = find.trim().toLowerCase();
  const shown = (adding ? out : inIt).filter((p) => !needle || `${p.name} ${p.email}`.toLowerCase().includes(needle));
  const batchName = (id: string) => people.data?.cohorts.find((b) => b.id === id)?.name ?? "";
  const step = (body: Parameters<typeof lectureCalls.materialStep>[1]) => lectureCalls.materialStep(c.id, body);
  const setOpen = (published: boolean) => attempt(() => lectureCalls.editCourse(c.id, { published }), "lecture.change", published ? "Students can open it" : "It is a draft now");

  const addFile = async (instead?: CourseMaterialRow) => {
    setPane(null);
    const f = await pickMaterialFile(files.data?.accept ?? ["pdf"]);
    if (!f) return;
    if ("error" in f) return say(f.error);
    setShare(0);
    await attempt(() => (instead ? replaceMaterial(step, instead.id, f, setShare) : uploadMaterial(step, f, setShare).then(() => undefined)), "lecture.change", instead ? "The new file is in" : "Added").catch(() => undefined);
    setShare(null);
  };
  const move = (m: CourseMaterialRow, by: 1 | -1) => {
    const ids = items.map((x) => x.id);
    const i = ids.indexOf(m.id);
    const j = i + by;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j]!, ids[i]!];
    quietly(() => step({ step: "order", ids }), "lecture.change");
  };
  const takeOut = (p: CoursePersonRow) => {
    setPane(null);
    void confirmed({ policy: "course.takeOut", ask: { title: `Take ${p.name ?? p.email} out of the course?`, body: "They do not see its lectures any more.", yes: "Take out", tone: "problem" }, word: `${p.name ?? p.email} is out of the course`, run: () => lectureCalls.coursePeople(c.id, { action: "unenroll", userId: p.id }), changes: "lecture.change" });
  };

  const head = (
    <Stack gap={12}>
      {line}
      {!c.published ? <Notice tone="careful">A draft. Students do not see this course.</Notice> : null}
      <Tabs
        items={[
          { id: "files", title: "Files", count: items.length || undefined },
          { id: "people", title: "People", count: inIt.length || undefined },
        ]}
        on={tab}
        onChange={(t) => (setTab(t), setFind(""), setAdding(null))}
        testID="course-tabs"
      />
      {tab === "files" ? (
        <>
          {share !== null ? <Notice icon="paper">{`Sending the file, ${Math.round(share * 100)} percent`}</Notice> : null}
          {files.data === null ? <T tone="soft">Files open after the next update of the server.</T> : null}
          {!files.data && files.data !== null ? <Load q={files} skeleton="rows" what="the files">{() => null}</Load> : null}
          {may && files.data ? (
            <Beside min={7}>
              <Quiet icon="plus" onPress={() => void addFile()} testID="file-add">
                Add a file
              </Quiet>
              <Quiet icon="video" onPress={() => open(`/admin/lectures/add?course=${c.id}`)} testID="video-add">
                Upload a video file
              </Quiet>
              <Quiet icon="link" onPress={() => (setFile(null), setPane("link"))} testID="link-add">
                Add a link
              </Quiet>
            </Beside>
          ) : null}
        </>
      ) : (
        <>
          {people.data === null ? <T tone="soft">People open after the next update of the server.</T> : null}
          {!people.data && people.data !== null ? <Load q={people} skeleton="rows" what="the people">{() => null}</Load> : null}
          {(adding ? out : inIt).length > 12 || needle ? <Search value={find} onChange={setFind} hint="Name or email" /> : null}
          {adding ? <T tone="soft">Tick who should see this course.</T> : may && out.length ? (
            <Quiet icon="plus" onPress={() => (setAdding([]), setFind(""))} testID="people-add">
              Add people
            </Quiet>
          ) : null}
        </>
      )}
    </Stack>
  );
  type Item = { id: string; m?: CourseMaterialRow; p?: CoursePersonRow };
  const data: Item[] = tab === "files" ? items.map((m) => ({ id: m.id, m })) : shown.map((p) => ({ id: p.id, p }));
  return (
    <>
      <Screen
        title={c.published ? `Open to ${plural(inIt.length, "student")}` : "Not open yet"}
        over={c.title}
        back="/admin/lectures"
        testID="course"
        onRefresh={() => Promise.all([refresh(), files.refetch(), people.refetch()])}
        side={adding ? <Round icon="cross" label="Stop adding" onPress={() => setAdding(null)} /> : may ? <Round icon="more" label="More" onPress={() => setPane("more")} testID="course-more" /> : undefined}
        dock={
          !may ? undefined : adding ? (
            <Button icon="plus" needsNet off={adding.length ? false : "Tick somebody first"} onPress={() => attempt(() => lectureCalls.coursePeople(c.id, { action: "enroll", userIds: adding }), "lecture.change", "They see it now").then(() => setAdding(null))}>
              {adding.length ? `Add ${plural(adding.length, "student")}` : "Add them"}
            </Button>
          ) : !c.published ? (
            <Button icon="eye" needsNet onPress={() => setOpen(true)} testID="course-open">
              Open to students
            </Button>
          ) : undefined
        }
        list={
          <Rows
            data={data}
            keyOf={(x) => x.id}
            head={head}
            empty={tab === "files" ? files.data ? <Empty title="No files yet">Add a PDF or a link. Students find it under the lectures.</Empty> : null : people.data ? <T tone="soft">{needle ? `Nobody is called ${find.trim()}` : "Nobody is in this course yet."}</T> : null}
            row={(x) =>
              x.m ? (
                <Row icon={ICON[x.m.kind]} title={x.m.title} sub={[x.m.format?.toUpperCase(), fileSizeWords(x.m.sizeBytes), x.m.kind === "link" ? "Link" : null].filter(Boolean).join(", ")} more={x.m.status === "failed" ? <Badge tone="problem">Did not arrive</Badge> : x.m.status === "pending" ? <Badge tone="careful">Still coming</Badge> : undefined} onPress={may ? () => (setFile(x.m!), setPane("file")) : undefined} testID={`file-${x.m.id}`} />
              ) : adding ? (
                <Card pad={false}>
                  <Tick on={adding.includes(x.p!.id)} title={x.p!.name ?? x.p!.email} sub={x.p!.cohortIds.map(batchName).filter(Boolean).join(", ") || undefined} onPress={() => setAdding(adding.includes(x.p!.id) ? adding.filter((i) => i !== x.p!.id) : [...adding, x.p!.id])} />
                </Card>
              ) : (
                <Row lead={<Avatar name={x.p!.name ?? x.p!.email} size={38} />} title={x.p!.name ?? x.p!.email} sub={x.p!.cohortIds.map(batchName).filter(Boolean).join(", ") || "No batch"} onPress={may ? () => (setPerson(x.p!), setPane("person")) : undefined} testID={`person-${x.p!.id}`} />
              )
            }
          />
        }
      />
      <Panel open={pane === "more"} onClose={() => setPane(null)} title="This course">
        <Options
          items={[
            { icon: "pen", title: "Change the name", onPress: () => setPane("name") },
            ...(c.published ? [{ icon: "lock" as const, title: "Make it a draft", sub: "Students stop seeing it. Nothing is lost", onPress: () => (setPane(null), void setOpen(false).catch(() => undefined)) }] : []),
            { icon: "trash" as const, title: "Delete it", tone: "problem" as const, onPress: () => setPane("delete"), testID: "course-delete" },
          ]}
        />
      </Panel>
      <Panel open={pane === "name"} onClose={() => setPane(null)} title="Name of the course">
        {pane === "name" ? <NameInside first={c.title} onSave={(title) => attempt(() => lectureCalls.editCourse(c.id, { title }), "lecture.change", "Saved").then(() => setPane(null))} problem={courseTitleProblem} /> : null}
      </Panel>
      <Panel open={pane === "file" && !!file} onClose={() => setPane(null)} title={file?.title ?? ""}>
        {file ? (
          <>
            <NameInside key={file.id} first={file.title} problem={(t) => (t.trim() ? null : "Give it a name.")} onSave={(title) => attempt(() => step({ step: "rename", materialId: file.id, title }), "lecture.change", "Saved").then(() => setPane(null))} />
            <Options
              items={[
                ...(file.kind !== "link" ? [{ icon: "refresh" as const, title: "Put a newer file here", onPress: () => void addFile(file) }] : []),
                { icon: "up", title: "One up", onPress: () => move(file, -1) },
                { icon: "down", title: "One down", onPress: () => move(file, 1) },
                { icon: "trash", title: "Remove", tone: "problem", onPress: () => (setPane(null), void confirmed({ policy: "course.removeFile", ask: { title: `Remove ${file.title}?`, body: "Students do not see it any more.", yes: "Remove it", tone: "problem" }, word: `${file.title} is removed`, run: () => step({ step: "remove", materialId: file.id }), changes: "lecture.change" })) },
              ]}
            />
          </>
        ) : null}
      </Panel>
      <Panel open={pane === "link"} onClose={() => setPane(null)} title="Add a link">
        {pane === "link" ? <LinkInside onSave={(title, url) => attempt(() => step({ step: "link", title, url }), "lecture.change", "Added").then(() => setPane(null))} /> : null}
      </Panel>
      <Panel open={pane === "person" && !!person} onClose={() => setPane(null)} title={person?.name ?? person?.email ?? ""}>
        {person ? (
          <>
            <Group title="Batch">
              <Card pad={false} gap={0}>
                {(people.data?.cohorts ?? []).filter((b) => b.status !== "ended").map((b) => {
                  const on = person.cohortIds.includes(b.id);
                  return <Tick key={b.id} on={on} title={b.name} onPress={() => (setPerson({ ...person, cohortIds: on ? person.cohortIds.filter((x) => x !== b.id) : [...person.cohortIds, b.id] }), quietly(() => lectureCalls.coursePeople(c.id, { action: "cohort", userId: person.id, cohortId: b.id, op: on ? "remove" : "add" }), "student.batch"))} />;
                })}
              </Card>
            </Group>
            <Quiet icon="cross" tone="problem" onPress={() => takeOut(person)}>
              Take out of this course
            </Quiet>
          </>
        ) : null}
      </Panel>
      <DeletePanel c={c} n={inIt.length} open={pane === "delete"} onClose={() => setPane(null)} onDraft={() => (setPane(null), void setOpen(false).catch(() => undefined))} />
    </>
  );
}

function NameInside({ first, onSave, problem }: { first: string; onSave: (t: string) => unknown; problem: (t: string) => string | null }) {
  const [t, setT] = React.useState(first);
  return (
    <Stack>
      <Field label="Name" value={t} onChange={setT} max={200} error={problem(t)} />
      <Button icon="check" needsNet off={problem(t) ? "Give it a name" : t.trim() === first ? "Nothing is different" : false} onPress={() => onSave(t.trim())}>
        Save
      </Button>
    </Stack>
  );
}
function LinkInside({ onSave }: { onSave: (title: string, url: string) => unknown }) {
  const [title, setTitle] = React.useState("");
  const [url, setUrl] = React.useState("https://");
  const [tried, setTried] = React.useState(false);
  const fault = linkProblem(title, url);
  return (
    <Stack>
      <Field label="Name" value={title} onChange={setTitle} hint="Mental Healthcare Act" error={tried && !title.trim() ? fault : null} />
      <Field label="Link" value={url} onChange={setUrl} type="email" error={tried && title.trim() ? fault : null} />
      <Button icon="plus" needsNet onPress={() => (setTried(true), fault ? undefined : onSave(title.trim(), url.trim()))}>
        Add it
      </Button>
    </Stack>
  );
}
function DeletePanel({ c, n, open, onClose, onDraft }: { c: AdminLessonCourse; n: number; open: boolean; onClose: () => void; onDraft: () => void }) {
  const w = useDeleteWarning("courses", c.id, open);
  const [t, setT] = React.useState("");
  const same = t.trim() === (w.data?.title ?? c.title).trim();
  return (
    <Panel open={open} onClose={onClose} title={`Delete ${c.title}?`}>
      <Load q={w} skeleton="text" what="what goes with it">
        {(d) => (d ? <Lines items={[...d.lines, ...(n ? [`${plural(n, "student")} cannot open it any more.`] : [])]} /> : <T>Deleting from the phone starts after the next update of the server.</T>)}
      </Load>
      {w.data && !w.data.allowed ? <T v="bold">Students sent work here, so it stays. You can make it a draft.</T> : null}
      <T tone="soft">As a draft nobody sees it and nothing is lost.</T>
      {c.published ? (
        <Quiet icon="lock" onPress={onDraft}>
          Make it a draft instead
        </Quiet>
      ) : null}
      {w.data?.allowed ? (
        <>
      <Field label={`Type ${c.title}`} value={t} onChange={setT} testID="course-delete-name" />
      <Button tone="problem" icon="trash" needsNet off={same ? false : "Type the name first"} onPress={() => attempt(() => lectureCalls.remove("courses", c.id, w.data!), "lecture.delete", "Deleted").then(() => (onClose(), goBack("/admin/lectures")))} testID="course-delete-yes">
        Delete the course
      </Button>
        </>
      ) : null}
    </Panel>
  );
}
