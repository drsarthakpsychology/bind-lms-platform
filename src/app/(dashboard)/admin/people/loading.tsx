import { AdminLoading } from "../_v2/v2-context";
import { AdminShape, ControlsShape, TableShape } from "../_v2/loading-shapes";

/** Pipeline while it loads: the search and filters, then the people. */
export default function Loading() {
  return (
    <AdminLoading
      shape={
        <AdminShape title="Enquiries" lead>
          <ControlsShape search n={3} />
          <TableShape columns={5} rows={10} />
        </AdminShape>
      }
    />
  );
}
