import { AdminLoading } from "../../_v2/v2-context";
import { AdminShape, RowsShape, TabsShape } from "../../_v2/loading-shapes";

/** Online attendance while it loads: the view tabs, then the rows. */
export default function Loading() {
  return (
    <AdminLoading
      shape={
        <AdminShape title="Online attendance">
          <TabsShape labels={["Waiting", "Approved", "Not approved", "All", "Mark online"]} />
          <RowsShape n={6} />
        </AdminShape>
      }
    />
  );
}
