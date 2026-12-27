/** Which failures prove that a request never left the phone. */
import { makeFetchTransport } from "@/api/client";
import { ApiFailure } from "@/api/errors";

const req = { method: "POST" as const, path: "/x", headers: {} };
const fails = (message: string) => async () => {
  throw new TypeError(message);
};
const sentOf = (t: ReturnType<typeof makeFetchTransport>) => t(req).then(() => "went", (e: ApiFailure) => e.details.sent);
const NO_HOST = 'Unable to resolve host "x.test": No address associated with hostname';

it("no way to the server, and nothing was open: surely not sent", async () => {
  expect(await sentOf(makeFetchTransport(fails(NO_HOST) as never))).toBe(false);
});
it("a connection that broke, or words we do not know: may have arrived", async () => {
  for (const m of ["Software caused connection abort", "Network request failed", "unexpected end of stream"]) expect(await sentOf(makeFetchTransport(fails(m) as never))).toBeUndefined();
});
it("soon after an answer an open connection may have taken it: not sure", async () => {
  let n = 0;
  const t = makeFetchTransport((async () => {
    if (n++) throw new TypeError(NO_HOST);
    return { status: 200, json: async () => ({ ok: true, data: 1 }), headers: { get: () => null } };
  }) as never);
  await t(req);
  expect(await sentOf(t)).toBeUndefined();
});
