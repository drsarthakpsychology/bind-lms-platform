import { AdminLoading } from "../../../_v2/v2-context";
import { AdminShape, BlockShape, RowsShape } from "../../../_v2/loading-shapes";

/** One student's tracker while it loads: the way back, the name, OPD days, then leave. */
export default function Loading() {
  return (
    <AdminLoading
      shape={
        <AdminShape back="Trackers" lead>
          <BlockShape title="OPD days">
            <RowsShape n={4} />
          </BlockShape>
          <BlockShape title="Leave">
            <RowsShape n={3} />
          </BlockShape>
        </AdminShape>
      }
    />
  );
}
