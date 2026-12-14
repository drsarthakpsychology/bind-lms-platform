import { AdminLoading } from "../../_v2/v2-context";
import { AdminShape, BlockShape, RowsShape, TableShape } from "../../_v2/loading-shapes";

/** OPD while it loads: the OPD days, then cases and batch. */
export default function Loading() {
  return (
    <AdminLoading
      shape={
        <AdminShape title="OPD" lead>
          <BlockShape title="OPD days">
            <RowsShape n={5} />
          </BlockShape>
          <BlockShape title="Cases and batch">
            <TableShape columns={5} rows={6} />
          </BlockShape>
        </AdminShape>
      }
    />
  );
}
