/** Page used by scripts/models/build-stills.mjs: draws one model at rest for a picture. */
import { mountModel, type ModelKind } from "@/components/models3d/core";
import { isInside } from "@/components/models3d/core/brain-info";
import { REGION_PIECES, type BrainModel, type RegionId } from "@/components/models3d/core/brain-model";
import { Viewer } from "@/components/models3d/core/viewer";
import { DOPAMINE_3D } from "@/components/study/scenes/brain-paths";
import { pathsLook, type PathId } from "@/lib/models/dopamine";

const w = window as unknown as Record<string, unknown>;
w.shoot = async (kind: ModelKind, state: Record<string, unknown>, width: number, height: number) => {
  document.body.innerHTML = `<div style="position:relative;width:${width}px;height:${height}px"><canvas style="width:100%;height:100%;display:block"></canvas><div id="o" style="position:absolute;left:0;top:0;right:0;bottom:0;overflow:hidden"></div></div>`;
  const v = new Viewer({ canvas: document.querySelector("canvas")!, overlay: document.getElementById("o")!, level: 2, still: true, colors: { fg: "#111111", bg: "#ffffff", card: "#ffffff", brand: "#1d44d8", primary: "#cdf24b", danger: "#c4271b" } });
  v.size(width, height);
  const m = await mountModel(kind, v);
  m.show((state.path ? pathsLook(state.path as PathId, "none", DOPAMINE_3D) : state) as never);
  await new Promise((r) => setTimeout(r, 400));
  if (kind !== "brain" || state.path) return null;
  const spots: Record<string, [number, number]> = {};
  for (const id of Object.keys(REGION_PIECES) as RegionId[]) {
    if (isInside(id) !== (state.view === "inside")) continue;
    const p = (m as unknown as BrainModel).spot(id).at.clone().project(v.camera);
    spots[id] = [Math.round(((p.x + 1) / 2) * 1000) / 10, Math.round(((1 - p.y) / 2) * 1000) / 10];
  }
  return spots;
};
