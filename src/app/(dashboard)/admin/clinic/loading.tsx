import { AdminLoading } from "../_v2/v2-context";
import { TileBones } from "@/components/ds";
import { BlocksSwitch } from "@/components/ds/v2";
import { AdminShape, BlockShape, ControlsShape, DayShape, FiguresShape, RowsShape } from "../_v2/loading-shapes";

/** Clinic today while it loads: the day, the numbers, then today's sessions. */
export default function Loading() {
  return (
    <AdminLoading
      shape={
        <AdminShape title="Clinic">
          <BlocksSwitch
            next={
              <>
                <TileBones sizes={[2]} className="ds-tiles-fill" />
                <ControlsShape n={2} />
              </>
            }
            old={
              <>
                <DayShape />
                <FiguresShape n={4} />
              </>
            }
          />
          <BlockShape title="Today">
            <RowsShape n={5} />
          </BlockShape>
        </AdminShape>
      }
    />
  );
}
