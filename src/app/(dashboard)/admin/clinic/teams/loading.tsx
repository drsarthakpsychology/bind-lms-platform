import { AdminLoading } from "../../_v2/v2-context";
import { AdminShape, RowsShape, TabsShape } from "../../_v2/loading-shapes";

/** OPD teams while it loads: the view tabs, then the teams. */
export default function Loading() {
  return (
    <AdminLoading
      shape={
        <AdminShape title="OPD teams">
          <TabsShape labels={["Teams", "Same day every week requests", "Schedule"]} />
          <RowsShape n={6} />
        </AdminShape>
      }
    />
  );
}
