import { AdminLoading } from "../../_v2/v2-context";
import { AdminShape, BlockShape, RowsShape } from "../../_v2/loading-shapes";

/** OPD planner while it loads: the planner line, then the students. */
export default function Loading() {
  return (
    <AdminLoading
      shape={
        <AdminShape title="OPD planner">
          <BlockShape title="Students">
            <RowsShape n={8} />
          </BlockShape>
        </AdminShape>
      }
    />
  );
}
