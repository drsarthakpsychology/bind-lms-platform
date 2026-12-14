import { Bone, Frame, Rows, Title } from "@/components/ds/loading";

/** Clinic while it loads: the title, today's schedule, then the clinic screens as rows. */
export default function Loading() {
  return (
    <Frame>
      <Title text="Clinic" />
      <div aria-hidden className="flex min-w-0 flex-col gap-2">
        <div className="flex min-h-11 min-w-0 items-center justify-between gap-4">
          <p className="type-h3">Schedule today</p>
          <Bone className="h-4 w-10" />
        </div>
        <Rows n={2} sub />
      </div>
      <Rows n={5} lead />
    </Frame>
  );
}
