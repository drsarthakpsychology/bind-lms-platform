import { AdminLoading } from "../../_v2/v2-context";
import { AdminShape, RowsShape, TabsShape } from "../../_v2/loading-shapes";

/** OPD schedule while it loads: the steps as tabs, then the step's list. */
export default function Loading() {
  return (
    <AdminLoading
      shape={
        <AdminShape title="OPD schedule" lead>
          <TabsShape labels={["1 Preferences", "2 Leads", "3 Make schedule", "4 Preview", "5 Published", "Requests"]} />
          <RowsShape n={6} />
        </AdminShape>
      }
    />
  );
}
