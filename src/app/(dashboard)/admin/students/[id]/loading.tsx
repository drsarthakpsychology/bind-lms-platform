import { AdminLoading } from "../../_v2/v2-context";
import { AdminShape, FiguresShape, RowsShape, TabsShape } from "../../_v2/loading-shapes";

/** One student while it loads: the way back, the name, the tabs, then the overview. */
export default function Loading() {
  return (
    <AdminLoading
      shape={
        <AdminShape back="Students" lead>
          <TabsShape labels={["Overview", "Clinic", "Access & login", "Activity", "Credentials", "Messages"]} />
          <FiguresShape n={3} />
          <RowsShape n={5} />
        </AdminShape>
      }
    />
  );
}
