import * as React from "react";

import { useDoubts, useHome, useMe } from "@/api/queries";
import { BRAND } from "@/lib/brand";
import { openLink } from "@/lib/open";
import { hrefFor } from "@/nav/targets";
import { nextHref } from "@/next/nav/links";
import { useUpdateNotice } from "@/next/frame/update";
import { Badge, BlueCard, Button, Card, Empty, Group, Load, open, openTab, Quiet, Row, Screen, T } from "@/next/kit";
import { Who } from "./home";
import { Bar } from "./parts";

/** The small app of an account that has only lectures: Today and Me. Lectures and Doubts are the pages of Learn. It never shows a door it can not open. */

export function LoHome() {
  const q = useHome();
  const doubts = useDoubts(true).data?.items ?? [];
  const answered = doubts.filter((d) => d.status === "solved" || d.lastReplyBy === "faculty");
  const step = q.data?.step;
  const to = step ? hrefFor(step.target) : null;
  const update = useUpdateNotice();
  return (
    <Screen title={q.data?.allDone ? "Everything is watched" : step ? "Carry on here" : "Today"} onRefresh={() => q.refetch()} testID="lo-home">
      {update}
      <Load q={q} skeleton="blue" what="your lectures">
        {(d) => (
          <>
            {to ? (
              <BlueCard icon="video" kind={d.step.eyebrow || "Your lecture"} title={d.step.title} lead={d.step.meta ?? undefined} testID="lo-next">
                <Button icon="play" onPress={() => open(nextHref(to))} testID="lo-play">
                  {d.step.cta || "Watch"}
                </Button>
              </BlueCard>
            ) : (
              <Empty title="New lectures come here" button="See my lectures" onPress={() => open("/lo/lectures")}>
                Watch one again, or ask a doubt.
              </Empty>
            )}
            {d.courses.length ? (
              <Card gap={16} to="/lo/lectures" label="My lectures">
                {d.courses.map((c) => (
                  <Bar key={c.id} title={c.title} sub={`${c.completedCount} of ${c.totalLessons}`} part={c.totalLessons ? c.completedCount / c.totalLessons : 0} />
                ))}
              </Card>
            ) : null}
            {answered[0] ? (
              <Group title="Your doubts">
                <Row icon="help" title={answered[0].title} more={<Badge tone="good">Answered</Badge>} to={`/doubt/${answered[0].id}`} />
                {doubts.length > 1 ? <Row icon="list" title={`See all ${doubts.length}`} onPress={() => openTab("/lo/doubts")} testID="lo-doubts" /> : null}
              </Group>
            ) : null}
          </>
        )}
      </Load>
    </Screen>
  );
}

export function LoMe() {
  const q = useMe();
  const me = q.data;
  const update = useUpdateNotice();
  const ask = `${BRAND.whatsapp}?text=${encodeURIComponent("Hi, my VIBHA account is for lectures only. I would like to know about the full programme.")}`;
  return (
    <Screen title="Me" onRefresh={() => q.refetch()} testID="lo-me">
      {update}
      <Who me={me} />
      <Row icon="book" title="What I watched" sub="Every course, and the last two weeks" to="/progress" testID="lo-progress" />
      {me?.access?.can?.achievements ? <Row icon="certificate" title="Certificates" to="/certificates" /> : null}
      <Row icon="help" title="Help" sub="Write to Kavya, or find an answer" to="/help" testID="lo-help" />
      <Row icon="heart" title="Care" sub="Breathe, or check how you are" to="/care" testID="lo-care" />
      <Card gap={12}>
        <T v="h3">Real patients, in Ahmedabad</T>
        <T tone="soft">The full programme takes you from the lecture to the clinic.</T>
        <Quiet icon="message" onPress={() => void openLink(ask)} testID="lo-ask-full">
          Ask about it
        </Quiet>
      </Card>
    </Screen>
  );
}
