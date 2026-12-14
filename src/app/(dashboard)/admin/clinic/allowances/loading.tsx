import { AdminLoading } from "../../_v2/v2-context";
import { AdminShape, TableShape } from "../../_v2/loading-shapes";

/** Leaves allowed while it loads: the table of students and their leaves. */
export default function Loading() {
  return (
    <AdminLoading
      shape={
        <AdminShape title="Leaves allowed">
          <TableShape columns={4} rows={10} />
        </AdminShape>
      }
    />
  );
}
