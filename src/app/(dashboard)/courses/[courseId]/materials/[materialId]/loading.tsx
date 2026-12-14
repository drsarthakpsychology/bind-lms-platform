import { Bone } from "@/components/ds/loading";
import { WaitMoment } from "@/components/motion/wait-moment";

/**
 * A material while it opens: the same header bar as the viewer (Back, the
 * name), then the slow wait drawing where the file will be. One shape from
 * the tap to the file, so nothing jumps.
 */
export default function Loading() {
  return (
    <div aria-busy="true" className="flex h-full min-h-[calc(100dvh-var(--top-h))] flex-col">
      <div aria-hidden className="flex min-h-[3.75rem] items-center gap-2 border-b-2 border-border bg-card px-3 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2 sm:px-4">
        <Bone className="h-11 w-24 shrink-0 rounded-md" />
        <Bone className="h-4 w-[min(14rem,50%)]" />
      </div>
      <div className="flex flex-1 items-center justify-center p-8">
        <WaitMoment text="Opening the file" />
      </div>
    </div>
  );
}
