import { AdminLoading } from "../_v2/v2-context";
import { AdminShape, BlockShape, ControlsShape, FiguresShape, RowsShape } from "../_v2/loading-shapes";

/** Lab work while it loads: the numbers, the filters, then the practicals. */
export default function Loading() {
  return (
    <AdminLoading
      shape={
        <AdminShape title="Lab work" lead>
          <FiguresShape n={4} />
          <ControlsShape search n={2} />
          <BlockShape>
            <RowsShape n={6} />
          </BlockShape>
        </AdminShape>
      }
    />
  );
}
