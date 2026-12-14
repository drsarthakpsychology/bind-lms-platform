import { AdminLoading } from "../_v2/v2-context";
import { AdminShape, BlockShape, FiguresShape, TableShape } from "../_v2/loading-shapes";

/** Who needs a nudge while it loads: the numbers, then the quiet students. */
export default function Loading() {
  return (
    <AdminLoading
      shape={
        <AdminShape title="Who needs a nudge" lead>
          <FiguresShape n={4} />
          <BlockShape title="Quiet students">
            <TableShape columns={4} rows={8} />
          </BlockShape>
        </AdminShape>
      }
    />
  );
}
