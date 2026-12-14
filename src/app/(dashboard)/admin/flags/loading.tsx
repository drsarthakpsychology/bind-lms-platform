import { AdminLoading } from "../_v2/v2-context";
import { AdminShape, BlockShape, FiguresShape, RowsShape } from "../_v2/loading-shapes";

/** What's live while it loads: the numbers, then the switches in groups. */
export default function Loading() {
  return (
    <AdminLoading
      shape={
        <AdminShape title={"What's live"} lead>
          <FiguresShape n={3} />
          <BlockShape>
            <RowsShape n={5} />
          </BlockShape>
          <BlockShape>
            <RowsShape n={4} />
          </BlockShape>
        </AdminShape>
      }
    />
  );
}
