import { AdminLoading } from "../../_v2/v2-context";
import { AdminShape, RowsShape } from "../../_v2/loading-shapes";

/** Requests while they load. */
export default function Loading() {
  return (
    <AdminLoading
      shape={
        <AdminShape title="Requests">
          <RowsShape n={6} />
        </AdminShape>
      }
    />
  );
}
