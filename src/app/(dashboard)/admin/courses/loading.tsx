import { AdminLoading } from "../_v2/v2-context";
import { TileBones } from "@/components/ds";
import { BlocksSwitch } from "@/components/ds/v2";
import { AdminShape, TableShape } from "../_v2/loading-shapes";

/** Courses while they load: the courses. */
export default function Loading() {
  return (
    <AdminLoading
      shape={
        <AdminShape title="Courses and lectures" lead actions={1}>
          <BlocksSwitch next={<TileBones sizes={[1, 1, 1]} className="ds-tiles-odd lg:grid-cols-3!" />} old={<TableShape columns={4} rows={6} />} />
        </AdminShape>
      }
    />
  );
}
