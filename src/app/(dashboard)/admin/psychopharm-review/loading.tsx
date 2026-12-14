import { AdminLoading } from "../_v2/v2-context";
import { AdminShape, ControlsShape, TableShape } from "../_v2/loading-shapes";

/** Medicines while they load: the search, then the table. */
export default function Loading() {
  return (
    <AdminLoading
      shape={
        <AdminShape title="Medicines" lead>
          <ControlsShape search n={1} />
          <TableShape columns={4} rows={10} />
        </AdminShape>
      }
    />
  );
}
