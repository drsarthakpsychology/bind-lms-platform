import { Frame, Rows, Title } from "@/components/ds/loading";

/** My team while it loads: the title, then the people as rows. */
export default function Loading() {
  return (
    <Frame>
      <Title text="My team" />
      <Rows n={5} sub />
    </Frame>
  );
}
