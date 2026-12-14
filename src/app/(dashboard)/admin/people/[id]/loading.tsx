import { AdminLoading } from "../../_v2/v2-context";
import { AdminShape, RowsShape } from "../../_v2/loading-shapes";

/** One person while it loads: the way back, the name, then their details. */
export default function Loading() {
  return (
    <AdminLoading
      shape={
        <AdminShape back="Pipeline" lead>
          <RowsShape n={6} />
        </AdminShape>
      }
    />
  );
}
