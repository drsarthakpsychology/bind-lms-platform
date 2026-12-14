import { AdminLoading } from "../../_v2/v2-context";
import { AdminShape, FiguresShape, TableShape } from "../../_v2/loading-shapes";

/** Trackers while they load: the numbers, then the students table. */
export default function Loading() {
  return (
    <AdminLoading
      shape={
        <AdminShape title="Trackers">
          <FiguresShape n={3} />
          <TableShape columns={5} rows={10} />
        </AdminShape>
      }
    />
  );
}
