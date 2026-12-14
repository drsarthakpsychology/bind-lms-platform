import { AdminLoading } from "../_v2/v2-context";
import { AdminShape, TableShape } from "../_v2/loading-shapes";

/** Learning insights while they load: the table of students. */
export default function Loading() {
  return (
    <AdminLoading
      shape={
        <AdminShape title="Learning insights" lead>
          <TableShape columns={6} rows={10} />
        </AdminShape>
      }
    />
  );
}
