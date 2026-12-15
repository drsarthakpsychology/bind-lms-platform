import { AdminLoading } from "../_v2/v2-context";
import { AdminShape, ControlsShape, RowsShape, TabsShape } from "../_v2/loading-shapes";

/** Submissions while it loads: the status tabs, the filters, then the rows. */
export default function Loading() {
  return (
    <AdminLoading
      shape={
        <AdminShape title="Submissions" lead>
          <div className="flex min-w-0 flex-col gap-3">
            <TabsShape labels={["All", "To check", "Do it again", "Accepted", "Not accepted", "Graded"]} />
            <ControlsShape search n={3} />
          </div>
          <RowsShape n={8} />
        </AdminShape>
      }
    />
  );
}
