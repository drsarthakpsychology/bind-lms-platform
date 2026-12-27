/**
 * A lecture upload from the phone, full quality.
 *
 * The video goes from the phone straight to video storage through short-lived
 * links the website signs after its Super Admin check (POST
 * /admin/courses/:id/upload, the same steps the website's uploader uses). The
 * file never passes through the website, and nothing here touches playback or
 * its protection.
 *
 * Small files (under 32 MB) go in one request. Larger ones go in parts: each
 * part is copied to a small temporary file and sent by the phone's own upload
 * service, so a part keeps going while the app is in the background, and a
 * dropped connection loses one part at most. "Try again" asks storage which
 * parts it already has and carries on from there.
 *
 * Every message here is shown to the owner: plain words, no status codes.
 */
import { File, FileMode, Paths, UploadTask, UploadType } from "expo-file-system";
import * as ImagePicker from "expo-image-picker";

import { ApiFailure } from "@/api/errors";
import { checkVideoFile, type VideoCheck } from "@/lib/video-check";

export type PickedVideo = { uri: string; name: string; size: number; type: string; durationMs: number | null; /** What tells it from another video of the same size (videoFingerprint). */ print?: string | null };

/** Server steps (src/admin/ops.ts `uploadStep`, bound to one course). */
export type UploadServer = (body: import("./contract").LectureUploadBody) => Promise<unknown>;

/** Moving bytes: the real phone parts below, fakes in tests. */
export type UploadIo = {
  /** PUT one file to one link. Resolves with the HTTP status. `onBytes` hears bytes sent so far. `headers`: extra request headers (course files need them; lectures send none). */
  put: (url: string, uri: string, onBytes: (sent: number) => void, cancel: CancelBox, headers?: Record<string, string>) => Promise<number>;
  /** Copy bytes [offset, offset + length) of the video to a temporary file; answers its uri. */
  cut: (uri: string, offset: number, length: number, part: number) => Promise<string>;
  /** Read a small piece, to look inside the video before it is sent. Left out: nothing is looked at. */
  look?: (uri: string, offset: number, length: number) => Promise<Uint8Array>;
  /** Remove a temporary file (best effort). */
  drop: (uri: string) => void;
};

/** Lets Cancel and Pause stop the part on its way. A pause keeps what storage already has. */
export type CancelBox = { cancelled: boolean; paused?: boolean; stop: (() => void) | null };

/** One upload from start to the key the lecture is saved with. Keep it to resume after a failure. */
export type UploadJob = {
  video: PickedVideo;
  key: string | null;
  uploadId: string | null;
  partSize: number;
  partCount: number;
  done: Set<number>;
  finished: boolean;
  box: CancelBox;
};

export const newUploadJob = (video: PickedVideo): UploadJob => ({ video, key: null, uploadId: null, partSize: 0, partCount: 0, done: new Set(), finished: false, box: { cancelled: false, stop: null } });

const SIGN_BATCH = 12;
export const UPLOAD_WORDS = {
  cancelled: "Upload cancelled.",
  paused: "Paused.",
  failed: "The upload stopped. Check your internet and press Try again: it carries on from where it stopped.",
  refused: "Video storage refused the file. Press Try again, or pick the video again.",
  gone: "The upload expired. Pick the video again to start over.",
  read: "That video could not be read on this phone. Try picking it again.",
} as const;

const obj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});

function cancelled(job: UploadJob): void {
  if (job.box.cancelled) throw new ApiFailure("bad_request", UPLOAD_WORDS.cancelled, 0, { cancelled: true });
  if (job.box.paused) throw new ApiFailure("bad_request", UPLOAD_WORDS.paused, 0, { paused: true });
}

/** True when this failure was the person pressing Pause. */
export const wasPaused = (e: unknown) => e instanceof ApiFailure && Boolean(e.details.paused);
/** True when this failure was the person pressing Cancel. */
export const wasCancelled = (e: unknown) => e instanceof ApiFailure && Boolean(e.details.cancelled);

async function send(io: UploadIo, job: UploadJob, url: string, uri: string, onBytes: (n: number) => void): Promise<void> {
  let status: number;
  try {
    status = await io.put(url, uri, onBytes, job.box);
  } catch (e) {
    cancelled(job);
    throw e instanceof ApiFailure ? e : new ApiFailure("network", UPLOAD_WORDS.failed);
  }
  cancelled(job);
  if (status < 200 || status >= 300) throw new ApiFailure(status >= 400 && status < 500 && status !== 408 && status !== 429 ? "bad_request" : "network", status === 403 ? UPLOAD_WORDS.failed : UPLOAD_WORDS.refused, status);
}

/**
 * Upload the video (or carry on with `job` after a failure). `onShare` hears
 * 0 to 1 and never goes backwards. Answers the storage key to save the
 * lecture with. `onStart` hears once storage knows the upload, so the phone can
 * keep it for after the app was closed.
 */
export async function uploadLecture(server: UploadServer, io: UploadIo, job: UploadJob, onShare: (share: number) => void, onStart?: () => void): Promise<string> {
  const { video } = job;
  let top = 0;
  const tell = (bytes: number) => {
    const share = video.size > 0 ? Math.min(1, bytes / video.size) : 0;
    if (share > top) {
      top = share;
      onShare(share);
    }
  };
  job.box.cancelled = false;
  job.box.paused = false;
  if (job.finished && job.key) return job.key;

  if (!job.key) {
    const r = obj(await server({ step: "start", fileName: video.name, size: video.size, contentType: video.type }));
    if (job.box.cancelled) {
      // Cancel landed while the start was on its way: drop the upload it just opened.
      if (r.mode === "parts" && typeof r.key === "string" && typeof r.uploadId === "string") await server({ step: "cancel", key: r.key, uploadId: r.uploadId }).catch(() => undefined);
      cancelled(job);
    }
    if (r.mode === "single" && typeof r.url === "string" && typeof r.key === "string") {
      job.key = r.key;
      await send(io, job, r.url, video.uri, tell);
      job.finished = true;
      tell(video.size);
      return job.key;
    }
    if (r.mode !== "parts" || typeof r.key !== "string" || typeof r.uploadId !== "string") throw new ApiFailure("server_error", UPLOAD_WORDS.failed);
    job.key = r.key;
    job.uploadId = r.uploadId;
    job.partSize = Number(r.partSize) || 16 * 1024 * 1024;
    job.partCount = Number(r.partCount) || Math.ceil(video.size / job.partSize);
    onStart?.();
    cancelled(job);
  } else if (!job.uploadId) {
    // A single upload that failed: start over with a fresh link.
    job.key = null;
    return uploadLecture(server, io, job, onShare, onStart);
  } else {
    // Carry on: ask storage which parts it already has.
    try {
      const r = obj(await server({ step: "list", key: job.key, uploadId: job.uploadId }));
      const parts = Array.isArray(r.parts) ? r.parts.filter((n): n is number => typeof n === "number") : [];
      job.done = new Set(parts);
    } catch (e) {
      // The join may already have worked with its answer lost.
      const x = obj(await server({ step: "exists", key: job.key }).catch(() => null));
      if (x.exists === true) {
        job.finished = true;
        return job.key;
      }
      throw e instanceof ApiFailure && e.code !== "network" ? new ApiFailure("bad_request", UPLOAD_WORDS.gone) : e;
    }
  }

  const key = job.key;
  const uploadId = job.uploadId!;
  const bytesOf = (n: number) => (n < job.partCount ? job.partSize : video.size - job.partSize * (job.partCount - 1));
  const sentBefore = () => [...job.done].reduce((a, n) => a + bytesOf(n), 0);
  tell(sentBefore());
  const left = Array.from({ length: job.partCount }, (_, i) => i + 1).filter((n) => !job.done.has(n));
  for (let i = 0; i < left.length; i += SIGN_BATCH) {
    const batch = left.slice(i, i + SIGN_BATCH);
    const signed = obj(obj(await server({ step: "sign", key, uploadId, parts: batch })).urls);
    cancelled(job);
    for (const n of batch) {
      const url = signed[String(n)];
      if (typeof url !== "string") throw new ApiFailure("server_error", UPLOAD_WORDS.failed);
      let temp: string;
      try {
        temp = await io.cut(video.uri, (n - 1) * job.partSize, bytesOf(n), n);
      } catch {
        throw new ApiFailure("bad_request", UPLOAD_WORDS.read);
      }
      const base = sentBefore();
      try {
        await send(io, job, url, temp, (b) => tell(base + b));
      } finally {
        io.drop(temp);
      }
      job.done.add(n);
      tell(sentBefore());
    }
  }
  await server({ step: "finish", key, uploadId, partCount: job.partCount });
  job.finished = true;
  tell(video.size);
  return key;
}

/** Cancel: stop the part on its way and tell storage to drop the unfinished upload. */
export async function cancelUpload(server: UploadServer, job: UploadJob): Promise<void> {
  job.box.cancelled = true;
  try {
    job.box.stop?.();
  } catch {
    /* already over */
  }
  if (job.key && job.uploadId && !job.finished) await server({ step: "cancel", key: job.key, uploadId: job.uploadId }).catch(() => undefined);
}

/** Pause: stop the part on its way. What storage has stays there; `uploadLecture` with the same job goes on. */
export function pauseUpload(job: UploadJob): void {
  job.box.paused = true;
  try {
    job.box.stop?.();
  } catch {
    /* already over */
  }
}

/** Can every phone play it? Looked up in the file itself before anything is sent. */
export const checkPicked = async (io: UploadIo, v: PickedVideo): Promise<VideoCheck> => (io.look ? checkVideoFile(v.name, v.size, (at, n) => io.look!(v.uri, at, n)) : { verdict: "play", words: null });

/* ------------------------------------------------------------ the phone */

/** The real byte mover: the phone's upload service (keeps going in the background) and temporary part files. */
export const phoneIo: UploadIo = {
  put: async (url, uri, onBytes, box, headers) => {
    if (url.startsWith("mock://")) {
      onBytes(Number.MAX_SAFE_INTEGER);
      return 200;
    }
    const task = new UploadTask(new File(uri), url, { httpMethod: "PUT", uploadType: UploadType.BINARY_CONTENT, ...(headers ? { headers } : {}), onProgress: (p) => onBytes(p.bytesSent) });
    box.stop = () => task.cancel();
    try {
      const r = await task.uploadAsync();
      return r.status;
    } finally {
      box.stop = null;
    }
  },
  cut: async (uri, offset, length, part) => {
    const src = new File(uri).open(FileMode.ReadOnly);
    try {
      src.offset = offset;
      const bytes = await src.readBytes(length);
      const out = new File(Paths.cache, `lecture-part-${Date.now()}-${part}.bin`);
      if (out.exists) out.delete();
      out.create();
      await out.write(bytes);
      return out.uri;
    } finally {
      src.close();
    }
  },
  look: async (uri, offset, length) => {
    const f = new File(uri).open(FileMode.ReadOnly);
    try {
      f.offset = offset;
      return await f.readBytes(length);
    } finally {
      f.close();
    }
  },
  drop: (uri) => {
    try {
      const f = new File(uri);
      if (f.exists) f.delete();
    } catch {
      /* the phone clears its cache itself */
    }
  },
};

const VIDEO_TYPE_BY_EXT: Record<string, string> = { mp4: "video/mp4", m4v: "video/mp4", mov: "video/quicktime", webm: "video/webm", mkv: "video/x-matroska" };

/** The picker's answer as a video to upload, or why it cannot go. Pure. */
export function toVideo(asset: { uri: string; fileName?: string | null; fileSize?: number | null; mimeType?: string | null; duration?: number | null } | undefined, sizeOf: (uri: string) => number | null): PickedVideo | { error: string } {
  if (!asset?.uri) return { error: UPLOAD_WORDS.read };
  const name = (asset.fileName || asset.uri.split("/").pop() || "lecture.mp4").slice(-120);
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  // The file itself knows best: some pickers name a wrong size.
  const real = sizeOf(asset.uri);
  const size = real && real > 0 ? real : asset.fileSize;
  if (!size || size <= 0) return { error: UPLOAD_WORDS.read };
  const type = asset.mimeType?.startsWith("video/") ? asset.mimeType : (VIDEO_TYPE_BY_EXT[ext] ?? "video/mp4");
  // Android's pickers sometimes give a number instead of the name: the ending comes from the kind of file.
  const ending = asset.mimeType?.startsWith("video/") && !/\.[a-z0-9]{2,5}$/i.test(name) ? `.${Object.keys(VIDEO_TYPE_BY_EXT).find((k) => VIDEO_TYPE_BY_EXT[k] === asset.mimeType) ?? "mp4"}` : "";
  return { uri: asset.uri, name: name + ending, size, type, durationMs: typeof asset.duration === "number" ? asset.duration : null };
}

/**
 * Opens the phone's video picker. The original file is taken as it is: no
 * trimming, no squeezing, no re-encoding (Passthrough and Current on iPhone,
 * the original file on Android), so a 1080p lecture stays 1080p.
 */
export async function pickLectureVideo(): Promise<PickedVideo | { error: string } | null> {
  try {
    const r = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["videos"],
      allowsEditing: false,
      allowsMultipleSelection: false,
      quality: 1,
      videoQuality: ImagePicker.UIImagePickerControllerQualityType.High,
      videoExportPreset: ImagePicker.VideoExportPreset.Passthrough,
      preferredAssetRepresentationMode: ImagePicker.UIImagePickerPreferredAssetRepresentationMode.Current,
    });
    if (r.canceled) return null;
    return toVideo(r.assets?.[0], (uri) => {
      try {
        return new File(uri).size ?? null;
      } catch {
        return null;
      }
    });
  } catch {
    return { error: "The videos on this phone could not be opened." };
  }
}

/** A video that is not in the gallery: from Files, Downloads or a drive. */
export async function pickLectureFile(): Promise<PickedVideo | { error: string } | null> {
  try {
    const r = (await File.pickFileAsync({ mimeTypes: ["video/*"], multipleFiles: false } as never)) as { canceled: boolean; result: File | File[] | null };
    const f = r.canceled ? null : Array.isArray(r.result) ? r.result[0] : r.result;
    if (!f?.uri) return null;
    return toVideo({ uri: f.uri, fileName: f.name || null, fileSize: f.size, mimeType: f.type || null }, () => null);
  } catch {
    return { error: "The files on this phone could not be opened." };
  }
}

/** Is the picked video still on the phone, whole? */
export function stillThere(v: PickedVideo): boolean {
  try {
    const f = new File(v.uri);
    return f.exists && f.size === v.size;
  } catch {
    return false;
  }
}

/** "1.2 GB", "640 MB". */
export function sizeWords(bytes: number): string {
  if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(1)} GB`;
  return `${Math.max(1, Math.round(bytes / 1024 ** 2))} MB`;
}
