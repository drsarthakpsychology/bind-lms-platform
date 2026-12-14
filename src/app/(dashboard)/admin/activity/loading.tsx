import { AdminLoading } from "../_v2/v2-context";
import { AdminShape, FiguresShape, TableShape, TabsShape } from "../_v2/loading-shapes";

/** Activity while it loads: the view tabs, the numbers, then the table. */
export default function Loading() {
  return (
    <AdminLoading
      shape={
        <AdminShape title="Activity">
          <TabsShape labels={["Live now", "Cohorts", "Falling behind", "Everyone (30 days)"]} />
          <FiguresShape n={4} />
          <TableShape columns={5} rows={8} />
        </AdminShape>
      }
    />
  );
}
