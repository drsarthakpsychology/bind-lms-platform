import { AdminLoading } from "../../_v2/v2-context";
import { AdminShape, BlockShape, PanelShape, RowsShape } from "../../_v2/loading-shapes";

/** Timetable while it loads: the repeating week, then the sessions. */
export default function Loading() {
  return (
    <AdminLoading
      shape={
        <AdminShape title="Timetable">
          <BlockShape title="Repeating">
            <PanelShape />
          </BlockShape>
          <BlockShape title="Sessions">
            <RowsShape n={5} />
          </BlockShape>
        </AdminShape>
      }
    />
  );
}
