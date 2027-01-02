import { TileBones } from "@/components/ds";
import { Bone, Frame, Rows, Title } from "@/components/ds/loading";
import { BlocksSwitch } from "@/components/ds/v2";

/** Clinic while it loads. Blocks: the two dates, two weeks of days, then the tiles. Before it: today's schedule, then the clinic screens as rows. */
export default function Loading() {
  return (
    <BlocksSwitch
      next={
        <div role="status" aria-label="Loading" aria-busy="true" className="mx-auto flex w-full min-w-0 max-w-5xl min-[100rem]:max-w-[75rem] flex-col gap-8 px-1 sm:px-0">
          <p aria-hidden className="type-h1">
            Clinic
          </p>
          <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-2 lg:grid-rows-[auto_1fr] lg:gap-x-10 lg:gap-y-3">
          <TileBones sizes={[1, 1]} />
          <div aria-hidden className="mt-14 grid max-w-xl lg:col-start-2 lg:row-span-2 lg:row-start-1 grid-cols-7 content-start gap-1 min-[380px]:gap-1.5">
            {Array.from({ length: 14 }, (_, i) => (
              <span key={i} className="ds-day" />
            ))}
          </div>
          <TileBones sizes={[1, 1, 1, 1]} />
          </div>
        </div>
      }
      old={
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
      }
    />
  );
}
