import { AdminLoading } from "../../_v2/v2-context";
import { AdminShape, PanelShape, TabsShape } from "../../_v2/loading-shapes";

/** Add students while it loads: the two ways, then the box. */
export default function Loading() {
  return (
    <AdminLoading
      shape={
        <AdminShape title="Add students" back="Students" width="default">
          <TabsShape labels={["Type or paste emails", "Upload a file"]} />
          <PanelShape />
        </AdminShape>
      }
    />
  );
}
