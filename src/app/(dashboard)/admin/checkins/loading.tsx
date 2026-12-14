import { AdminLoading } from "../_v2/v2-context";
import { AdminShape, PanelShape, TableShape } from "../_v2/loading-shapes";

/** Wellbeing check-ins while they load: the trend, then the weeks. */
export default function Loading() {
  return (
    <AdminLoading
      shape={
        <AdminShape title="Wellbeing check-ins" lead>
          <PanelShape />
          <TableShape columns={4} rows={6} />
        </AdminShape>
      }
    />
  );
}
