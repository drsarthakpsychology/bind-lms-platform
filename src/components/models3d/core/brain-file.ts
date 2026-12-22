/**
 * Reads public/models/brain-*.bin (made by scripts/models/build-brain.mjs).
 * No three.js here, so the reader can be tested on its own.
 *
 * Layout once unzipped: 4 bytes header length, a JSON header, then for all
 * meshes in order: point steps (three per point), triangle corners, one shade
 * byte per point. Only the left side is stored; "L" meshes are mirrored.
 */
export type BrainMesh = { id: string; side: "L" | "mid"; positions: Float32Array; shade: Uint8Array; parts: { id: string; index: Uint32Array }[] };
type Head = { v: number; q: number; pos: number; ind: number; meshes: { id: string; side: "L" | "mid"; verts: number; parts: [string, number][] }[] };

/** Unzips with the browser's own unzipper; older ones load a small one. */
export async function gunzip(data: Uint8Array<ArrayBuffer>): Promise<Uint8Array> {
  if (data[0] !== 0x1f || data[1] !== 0x8b) return data; // the server already unzipped it
  if (typeof DecompressionStream !== "undefined") {
    const s = new Blob([data]).stream().pipeThrough(new DecompressionStream("gzip"));
    return new Uint8Array(await new Response(s).arrayBuffer());
  }
  const { gunzipSync } = await import("three/examples/jsm/libs/fflate.module.js");
  return gunzipSync(data);
}

export function readBrain(raw: Uint8Array): BrainMesh[] {
  const len = new DataView(raw.buffer, raw.byteOffset).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(raw.subarray(4, 4 + len))) as Head;
  if (head.v !== 1) throw new Error("unknown model file");
  let p = 4 + len;
  let i = p + head.pos;
  let a = i + head.ind;
  const num = (at: number): [number, number] => {
    let v = 0, shift = 0, b = 0;
    do {
      b = raw[at++];
      v |= (b & 127) << shift;
      shift += 7;
    } while (b & 128);
    return [v >>> 0, at];
  };
  return head.meshes.map((m) => {
    const positions = new Float32Array(m.verts * 3);
    const last = [0, 0, 0];
    for (let k = 0; k < positions.length; k++) {
      const [v, at] = num(p);
      p = at;
      last[k % 3] += v & 1 ? -((v + 1) / 2) : v / 2;
      positions[k] = last[k % 3] / head.q;
    }
    let hi = 0;
    const parts = m.parts.map(([id, count]) => {
      const index = new Uint32Array(count);
      for (let k = 0; k < count; k++) {
        const [v, at] = num(i);
        i = at;
        index[k] = hi - v;
        if (v === 0) hi++;
      }
      return { id, index };
    });
    const shade = raw.slice(a, a + m.verts);
    a += m.verts;
    return { id: m.id, side: m.side, positions, shade, parts };
  });
}
