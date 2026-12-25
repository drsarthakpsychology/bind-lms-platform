import { File, UploadTask } from "expo-file-system";

import { forgetRoad, putPaper } from "@/clinic/paper-road";

/** Some networks cannot reach the file storage: the PDF then goes through our own website. */
describe("sending a case PDF when the storage cannot be reached", () => {
  const prep = { uploadUrl: "https://r2.example/p1", headers: {}, backup: { path: "/api/papers/part?paper=p1&exp=1&sig=x", partBytes: 4 } };
  const upload = jest.fn();
  const web = jest.fn();
  beforeEach(() => {
    forgetRoad();
    upload.mockReset().mockRejectedValue(new Error("no route"));
    web.mockReset().mockResolvedValue({ ok: true, status: 200 });
    (UploadTask as unknown as jest.Mock).mockImplementation(() => ({ cancel: jest.fn(), uploadAsync: upload }));
    (File.prototype as unknown as { bytes: () => Promise<Uint8Array> }).bytes = async () => new Uint8Array([1, 2, 3, 4, 5, 6]);
    global.fetch = web as never;
  });
  afterEach(() => (UploadTask as unknown as jest.Mock).mockReset());

  it("goes in pieces through the website, and the next file does so at once", async () => {
    const shares: number[] = [];
    await putPaper("file:///a.pdf", prep, (s) => shares.push(s));
    expect(web.mock.calls.map((c) => [String(c[0]).replace(/^https?:\/\/[^/]+/, ""), c[1].body.length])).toEqual([
      ["/api/papers/part?paper=p1&exp=1&sig=x&part=0&of=2", 4],
      ["/api/papers/part?paper=p1&exp=1&sig=x&part=1&of=2", 2],
    ]);
    expect(shares.at(-1)).toBe(1);
    await putPaper("file:///b.pdf", prep, () => undefined);
    expect(upload).toHaveBeenCalledTimes(1);
  });

  it("the storage works: the website is not used; an older server without the second way fails as before", async () => {
    upload.mockResolvedValue({ status: 200, body: "" });
    await putPaper("file:///a.pdf", prep, () => undefined);
    expect(web).not.toHaveBeenCalled();
    upload.mockRejectedValue(new Error("no route"));
    await expect(putPaper("file:///a.pdf", { ...prep, backup: undefined }, () => undefined)).rejects.toThrow("could not be sent");
  });
});
