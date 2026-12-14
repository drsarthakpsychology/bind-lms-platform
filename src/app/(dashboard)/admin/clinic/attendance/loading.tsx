import { AdminLoading } from "../../_v2/v2-context";
import { AdminShape, ControlsShape, DayShape, TableShape } from "../../_v2/loading-shapes";

/** Attendance while it loads: the day, the search, then the sessions table. */
export default function Loading() {
  return (
    <AdminLoading
      shape={
        <AdminShape title="Attendance">
          <DayShape />
          <ControlsShape search n={2} />
          <TableShape columns={5} rows={8} />
        </AdminShape>
      }
    />
  );
}
