import { AdminLoading } from "../_v2/v2-context";
import { AdminShape, RowsShape } from "../_v2/loading-shapes";

/** AI cases while they load: the cases as rows. */
export default function Loading() {
  return (
    <AdminLoading
      shape={
        <AdminShape title="AI cases" lead width="default">
          <RowsShape n={6} />
        </AdminShape>
      }
    />
  );
}
