import { AdminLoading } from "../../../_v2/v2-context";
import { AdminShape, RowsShape } from "../../../_v2/loading-shapes";

/** Case PDFs while they load. */
export default function Loading() {
  return (
    <AdminLoading
      shape={
        <AdminShape title="OPD">
          <RowsShape n={8} />
        </AdminShape>
      }
    />
  );
}
