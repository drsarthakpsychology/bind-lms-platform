import { Bone } from "@/components/ds/loading";

/** The attendance code while it loads: the same white full screen, the code's square in the middle. */
export default function Loading() {
  return (
    <div role="status" aria-label="Loading" aria-busy="true" data-layout-ok-bar className="fixed inset-0 z-[60] flex flex-col bg-white">
      <div aria-hidden className="flex min-w-0 items-center justify-between gap-3 px-4 py-3 sm:px-8">
        <span className="flex min-w-0 flex-col gap-2">
          <Bone className="h-5 w-40" />
          <Bone className="h-4 w-56 max-w-full" />
        </span>
        <Bone className="size-11 rounded-md" />
      </div>
      <div aria-hidden className="flex flex-1 items-center justify-center p-6">
        <Bone className="aspect-square w-[min(70vw,60vh,28rem)] rounded-[var(--ds-radius)]" />
      </div>
    </div>
  );
}
