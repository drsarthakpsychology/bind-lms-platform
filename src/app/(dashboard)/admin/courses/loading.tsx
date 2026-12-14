import { AdminLoading } from "../_v2/v2-context";
import { AdminShape, TableShape } from "../_v2/loading-shapes";

/** Courses while they load: the table of courses. */
export default function Loading() {
  return (
    <AdminLoading
      shape={
        <AdminShape title="Courses" lead>
          <TableShape columns={4} rows={6} />
        </AdminShape>
      }
    />
  );
}
