import { AdminLoading } from "../../../_v2/v2-context";
import { AdminShape, RowsShape } from "../../../_v2/loading-shapes";

/** Case papers while they load: the filters, then the papers. */
export default function Loading() {
  return (
    <AdminLoading
      shape={
        <AdminShape title="OPD case papers">
          <RowsShape n={8} />
        </AdminShape>
      }
    />
  );
}
