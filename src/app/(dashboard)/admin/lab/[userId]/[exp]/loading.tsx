import { AdminLoading } from "../../../_v2/v2-context";
import { AdminShape, BlockShape, RowsShape, TableShape } from "../../../_v2/loading-shapes";

/** One student's practical while it loads: the way back, the name, runs, numbers, then the report. */
export default function Loading() {
  return (
    <AdminLoading
      shape={
        <AdminShape back="Lab work" lead>
          <BlockShape title="Runs">
            <RowsShape n={3} />
          </BlockShape>
          <BlockShape title="Numbers">
            <TableShape columns={4} rows={4} />
          </BlockShape>
        </AdminShape>
      }
    />
  );
}
