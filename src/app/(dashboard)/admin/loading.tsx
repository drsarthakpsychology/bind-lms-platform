import { BlocksSwitch } from "@/components/ds/v2";
import { AdminTodayBlocksSkeleton } from "./_v2/today-blocks-skeleton";
import { AdminLoading } from "./_v2/v2-context";
import { AdminShape, BlockShape, RowsShape, TableShape } from "./_v2/loading-shapes";

/** Today while it loads: the title and its counts line, Needs a look beside On VIBHA now, then Cohorts. */
export default function Loading() {
  return (
    <BlocksSwitch next={<AdminTodayBlocksSkeleton />} old={<AdminLoading
      shape={
        <AdminShape title="Today" lead actions={3}>
          <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-[var(--ds-6)] lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-[var(--ds-7)]">
            <BlockShape title="Needs a look">
              <RowsShape n={4} lead />
            </BlockShape>
            <BlockShape title="On VIBHA now">
              <RowsShape n={5} sub={false} />
            </BlockShape>
          </div>
          <BlockShape title="Batches">
            <TableShape columns={5} rows={3} />
          </BlockShape>
        </AdminShape>
      }
    />} />
  );
}
