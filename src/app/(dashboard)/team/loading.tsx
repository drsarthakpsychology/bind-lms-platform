import { BackRow, Frame, Rows, Title } from "@/components/ds/loading";

/** My team while it loads: the title, then the people as rows. */
export default function Loading() {
  return (
    <Frame>
      <div className="flex min-w-0 flex-col gap-1">
        <BackRow text="Clinic" />
        <Title text="My team" />
      </div>
      <Rows n={5} sub />
    </Frame>
  );
}
