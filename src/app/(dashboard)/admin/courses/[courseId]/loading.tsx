import { AdminLoading } from "../../_v2/v2-context";
import { AdminShape, BlockShape, RowsShape } from "../../_v2/loading-shapes";

/** One course while it loads: the way back, the name, then its lectures. */
export default function Loading() {
  return (
    <AdminLoading
      shape={
        <AdminShape back="Courses" lead actions={2}>
          <BlockShape title="Lectures">
            <RowsShape n={8} lead />
          </BlockShape>
        </AdminShape>
      }
    />
  );
}
