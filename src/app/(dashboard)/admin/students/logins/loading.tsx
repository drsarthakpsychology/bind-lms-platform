import { AdminLoading } from "../../_v2/v2-context";
import { AdminShape, ControlsShape, TableShape } from "../../_v2/loading-shapes";

/** Login links while they load: the table of students. */
export default function Loading() {
  return (
    <AdminLoading
      shape={
        <AdminShape title="Login links" back="Students" lead>
          <ControlsShape search n={1} />
          <TableShape columns={4} rows={10} />
        </AdminShape>
      }
    />
  );
}
