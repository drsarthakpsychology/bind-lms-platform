import { AdminLoading } from "../../../_v2/v2-context";
import { AdminShape, RowsShape } from "../../../_v2/loading-shapes";

/** One session while it loads: the way back, the session's name, then who came. */
export default function Loading() {
  return (
    <AdminLoading
      shape={
        <AdminShape back="Clinic" lead actions={1}>
          <RowsShape n={8} />
        </AdminShape>
      }
    />
  );
}
