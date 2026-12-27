"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import type { StudentTask } from "@/lib/course/student-task";

type FormProps = { task: StudentTask; viewerId: string; href: string };

/** The form's code did not come (no connection): the lecture page has the same form. */
function NotLoaded({ href }: FormProps) {
  return (
    <p className="pb-5 pt-1 type-body">
      This did not load.{" "}
      {/* A plain link: a full page load also brings the newest code. */}
      <a href={href} className="font-semibold text-link underline underline-offset-4">
        Open the lecture
      </a>{" "}
      to submit.
    </p>
  );
}

/**
 * The hand-in forms (file, text, quiz, link) are their own file, asked for when
 * a row is opened: Today carries none of it.
 */
const Form = dynamic<FormProps>(
  () =>
    import("@/app/(dashboard)/courses/[courseId]/lessons/[lessonId]/task-block").then(
      ({ TaskBlock }) =>
        function DueForm({ task, viewerId }: FormProps) {
          return <TaskBlock task={task} viewerId={viewerId} compact className="pb-5 pt-1" />;
        },
      () => NotLoaded,
    ),
  {
    loading: () => (
      <p role="status" className="min-h-24 pb-5 pt-1 type-small text-muted-foreground">
        Loading
      </p>
    ),
  },
);

/** One assignment that can still be sent: a folded line, with the form inside once it is opened. Closing it keeps what was written. */
export function DueRow({ children, ...form }: FormProps & { children: React.ReactNode }) {
  const [opened, setOpened] = React.useState(false);
  const row = React.useRef<HTMLDetailsElement>(null);
  // Opened before the page came alive: that tap told nobody.
  React.useEffect(() => {
    if (row.current?.open) setOpened(true);
  }, []);
  return (
    <details ref={row} className="group/due min-w-0" onToggle={(e) => e.currentTarget.open && setOpened(true)}>
      {children}
      {opened ? <Form {...form} /> : null}
    </details>
  );
}
