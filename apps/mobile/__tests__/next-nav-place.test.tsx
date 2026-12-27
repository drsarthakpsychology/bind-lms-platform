/** Back comes to the same place of a page: a page that lies under another one measures 0, and must not become shorter for it. */
import { footHeight } from "@/next/kit/page";

test("the fixed part at the foot keeps its height while another page lies above", () => {
  expect(footHeight(85.6, 0)).toBe(86);
  expect(footHeight(0, 86)).toBe(86);
  expect(footHeight(120, 86)).toBe(120);
});
