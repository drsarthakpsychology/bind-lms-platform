import { screen } from "@testing-library/react-native";
import { UploadTask } from "expo-file-system";
import * as React from "react";

import type { Submission } from "@/api/contract";
import { api } from "@/auth";
import { SubmissionCard } from "@/lecture/assignment";
import { handInFiles, handInRecording } from "@/lecture/handin";
import { Sending } from "@/lecture/handin-ui";
import { render } from "./utils";

type Opts = { onProgress?: (p: { bytesSent: number; totalBytes: number }) => void };

describe("hand-in progress by bytes", () => {
  let post: jest.SpyInstance;
  beforeEach(() => {
    (UploadTask as unknown as jest.Mock).mockImplementation((_f: unknown, _url: string, opts: Opts) => ({
      uploadAsync: async () => {
        opts.onProgress?.({ bytesSent: 25, totalBytes: 100 });
        opts.onProgress?.({ bytesSent: 100, totalBytes: 100 });
        return { status: 200, body: "" };
      },
    }));
    post = jest.spyOn(api, "post").mockImplementation(async (path: string) => (path.endsWith("/uploads") ? { path: "p", uploadUrl: "https://upload.example/x", headers: {} } : { submission: null }) as never);
  });
  afterEach(() => {
    post.mockRestore();
    (UploadTask as unknown as jest.Mock).mockReset();
  });

  it("the bar moves inside each file, not only between files", async () => {
    const seen: number[] = [];
    await handInFiles("a1", [{ uri: "file:///a.pdf", name: "a.pdf", size: 100 }, { uri: "file:///b.pdf", name: "b.pdf", size: 100 }], "", (done, total) => seen.push(done / total));
    expect(seen).toEqual([0, 0.125, 0.5, 0.5, 0.625, 1, 1]);
  });

  it("a recording reports how much is sent", async () => {
    const seen: number[] = [];
    await handInRecording("a2", "file:///cache/recording.m4a", (s) => seen.push(s));
    expect(seen).toEqual([0.25, 1]);
  });

  it("shows the percentage in words beside the bar", async () => {
    await render(<Sending pct={42} testID="s" />);
    expect(screen.getByText("Sending, 42%", { includeHiddenElements: true })).toBeTruthy();
    expect(screen.getByLabelText("Sending, 42%")).toBeTruthy();
  });

  it("a fresh hand-in lands the Handed in stamp on its card; an old one does not", async () => {
    const sub = { id: "s1", status: "submitted", isLate: false, score: null, feedback: null, files: [], hasAudio: false, editable: false, text: null } as unknown as Submission;
    const v = await render(<SubmissionCard sub={sub} />);
    expect(screen.queryByTestId("handed-in-stamp", { includeHiddenElements: true })).toBeNull();
    await v.unmount();
    await render(<SubmissionCard sub={sub} stamp={1} />);
    expect(screen.getByTestId("handed-in-stamp", { includeHiddenElements: true })).toBeTruthy();
  });
});
