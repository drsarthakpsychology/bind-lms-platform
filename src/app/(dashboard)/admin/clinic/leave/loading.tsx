import { AdminLoading } from "../../_v2/v2-context";
import { AdminShape, RowsShape, TabsShape } from "../../_v2/loading-shapes";

/** Leave requests while they load: the view tabs, then the requests. */
export default function Loading() {
  return (
    <AdminLoading
      shape={
        <AdminShape title="Leave">
          <TabsShape labels={["Waiting", "Approved", "Not approved", "All"]} />
          <RowsShape n={6} />
        </AdminShape>
      }
    />
  );
}
