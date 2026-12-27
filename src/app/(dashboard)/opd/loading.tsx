import { BackRow, Bone, Frame, Rows, Title } from "@/components/ds/loading";

/** My OPD while it loads: the title, cases done with the thin line, then my OPD days as rows. */
export default function Loading() {
  return (
    <Frame>
      <div className="flex min-w-0 flex-col gap-1">
        <BackRow text="Clinic" />
        <Title text="My OPD" />
      </div>
      <div aria-hidden className="flex min-w-0 flex-col gap-3">
        <span className="flex flex-wrap items-baseline gap-x-2">
          <Bone className="h-12 w-14 md:h-14" />
          <Bone className="h-6 w-28" />
        </span>
        <Bone className="h-1.5 w-full rounded-full" />
        <Bone className="h-4 w-[min(16rem,70%)]" />
      </div>
      <div aria-hidden className="flex min-w-0 flex-col gap-2">
        <p className="type-h3">My OPD days</p>
        <Rows n={4} sub />
      </div>
    </Frame>
  );
}
