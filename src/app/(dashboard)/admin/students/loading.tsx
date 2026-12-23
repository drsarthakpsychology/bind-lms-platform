import { AdminLoading } from "../_v2/v2-context";
import { TileBones } from "@/components/ds";
import { BlocksSwitch } from "@/components/ds/v2";
import { AdminShape, ControlsShape, TableShape } from "../_v2/loading-shapes";

/** Students while it loads: the search and filters, then the table. */
export default function Loading() {
  return (
    <AdminLoading
      shape={
        <AdminShape title="Students" lead actions={2}>
          <BlocksSwitch next={<TileBones sizes={[1, 1]} className="ds-tiles-low lg:grid-cols-2!" />} old={null} />
          <ControlsShape search n={3} />
          <TableShape columns={6} rows={10} />
        </AdminShape>
      }
    />
  );
}
