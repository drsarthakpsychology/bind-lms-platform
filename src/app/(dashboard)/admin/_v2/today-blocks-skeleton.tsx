import { TileBones } from "@/components/ds";

/** Admin Today while it loads: sessions, then what is waiting, in their own places. */
export function AdminTodayBlocksSkeleton() {
  return (
    <div role="status" aria-label="Loading" aria-busy="true" className="mx-auto flex w-full min-w-0 max-w-7xl flex-col gap-8 px-1 sm:px-0">
      <div aria-hidden className="flex flex-col gap-1">
        <p className="type-h1">Today</p>
        <span className="ds-tile-bone my-1 w-36" />
      </div>
      <div aria-hidden className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] xl:gap-12">
        <div className="flex min-w-0 flex-col gap-4">
          <p className="type-h3">Sessions today</p>
          <TileBones sizes={[2, 1, 1]} className="lg:grid-cols-2!" />
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          <p className="type-h3">Waiting for you</p>
          <div className="flex flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <span key={i} className="flex min-h-[72px] items-center">
                <span className="ds-tile-bone w-2/3" />
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
