import { AdminLoading } from "../../_v2/v2-context";
import { AdminShape, RowsShape } from "../../_v2/loading-shapes";

/** One review queue while it loads: the way back, the title, then the rows. */
export default function Loading() {
  return (
    <AdminLoading
      shape={
        <AdminShape back="Medicines" lead>
          <RowsShape n={8} />
        </AdminShape>
      }
    />
  );
}
