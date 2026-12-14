import { AdminLoading } from "../_v2/v2-context";
import { AdminShape, BlockShape, DayShape, FiguresShape, RowsShape } from "../_v2/loading-shapes";

/** Clinic today while it loads: the day, the numbers, then today's sessions. */
export default function Loading() {
  return (
    <AdminLoading
      shape={
        <AdminShape title="Clinic">
          <DayShape />
          <FiguresShape n={4} />
          <BlockShape title="Today">
            <RowsShape n={5} />
          </BlockShape>
        </AdminShape>
      }
    />
  );
}
