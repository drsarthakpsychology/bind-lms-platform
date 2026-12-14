import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { S3Client } from "@aws-sdk/client-s3";
import {
  abortR2MultipartUpload,
  completeR2MultipartUpload,
  createR2MultipartUpload,
  listR2UploadedParts,
  signR2UploadPartUrl,
} from "./r2";

// Fake credentials: signing is local maths, and `send` is stubbed, so no
// request ever leaves the test.
beforeEach(() => {
  process.env.CLOUDFLARE_ACCOUNT_ID = "acct";
  process.env.R2_ACCESS_KEY_ID = "AKIDTEST";
  process.env.R2_SECRET_ACCESS_KEY = "secret-test";
});
afterEach(() => vi.restoreAllMocks());

describe("upload in parts signing (upload only)", () => {
  it("signs one part for PUT with a short expiry", async () => {
    const url = new URL(await signR2UploadPartUrl("videos", "lessons/c1/source/u-a.mp4", "up-1", 7));
    expect(url.hostname.endsWith("acct.r2.cloudflarestorage.com")).toBe(true);
    expect(url.searchParams.get("partNumber")).toBe("7");
    expect(url.searchParams.get("uploadId")).toBe("up-1");
    expect(url.searchParams.get("X-Amz-Expires")).toBe("600");
    expect(url.searchParams.get("x-id")).toBe("UploadPart");
  });

  it("creates, lists across pages, completes and aborts with the right inputs", async () => {
    const sent: { name: string; input: Record<string, unknown> }[] = [];
    vi.spyOn(S3Client.prototype, "send").mockImplementation((async (cmd: { constructor: { name: string }; input: Record<string, unknown> }) => {
      sent.push({ name: cmd.constructor.name, input: cmd.input });
      if (cmd.constructor.name === "CreateMultipartUploadCommand") return { UploadId: "up-9" };
      if (cmd.constructor.name === "ListPartsCommand") {
        return cmd.input.PartNumberMarker
          ? { Parts: [{ PartNumber: 3, ETag: '"c"', Size: 5 }], IsTruncated: false }
          : { Parts: [{ PartNumber: 2, ETag: '"b"', Size: 10 }, { PartNumber: 1, ETag: '"a"', Size: 10 }], IsTruncated: true, NextPartNumberMarker: "2" };
      }
      return {};
    }) as never);

    expect(await createR2MultipartUpload("videos", "k", "video/mp4")).toBe("up-9");
    expect(sent[0].input).toMatchObject({ Bucket: "videos", Key: "k", ContentType: "video/mp4" });

    expect(await listR2UploadedParts("videos", "k", "up-9")).toEqual([
      { partNumber: 1, etag: '"a"', size: 10 },
      { partNumber: 2, etag: '"b"', size: 10 },
      { partNumber: 3, etag: '"c"', size: 5 },
    ]);
    expect(sent.filter((s) => s.name === "ListPartsCommand")).toHaveLength(2);

    await completeR2MultipartUpload("videos", "k", "up-9", [{ partNumber: 1, etag: '"a"' }]);
    expect(sent.at(-1)).toMatchObject({ name: "CompleteMultipartUploadCommand", input: { UploadId: "up-9", MultipartUpload: { Parts: [{ PartNumber: 1, ETag: '"a"' }] } } });

    await abortR2MultipartUpload("videos", "k", "up-9");
    expect(sent.at(-1)).toMatchObject({ name: "AbortMultipartUploadCommand", input: { Bucket: "videos", Key: "k", UploadId: "up-9" } });
  });
});
