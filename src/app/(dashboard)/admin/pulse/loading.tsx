import { AdminLoading } from "../_v2/v2-context";
import { AdminShape, TableShape } from "../_v2/loading-shapes";

/** Students who need help while it loads. */
export default function Loading() {
  return (
    <AdminLoading
      shape={
        <AdminShape title="Students who need help">
          <TableShape columns={3} rows={8} />
        </AdminShape>
      }
    />
  );
}
