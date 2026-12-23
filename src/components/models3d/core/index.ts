/**
 * Every 3D model by name. Each one loads only when a page shows it. This is
 * the single way in for the website (`model-canvas.tsx`) and for the app's
 * model page.
 */
import type { Model, Viewer } from "./viewer";
import type { BrainLook } from "./brain-model";
import type { NeuronState } from "./neuron-model";
import type { ReceptorState } from "./receptor-model";
import type { SynapseState } from "./synapse-model";

export type ModelStates = { brain: BrainLook; neuron: NeuronState; synapse: SynapseState; receptor: ReceptorState };
export type ModelKind = keyof ModelStates;

export async function mountModel<K extends ModelKind>(kind: K, viewer: Viewer, bytes?: () => Promise<ArrayBuffer>): Promise<Model<ModelStates[K]>> {
  let m: Model<never>;
  if (kind === "brain") m = (await (await import("./brain-model")).mountBrain(viewer, bytes)) as Model<never>;
  else if (kind === "neuron") m = new (await import("./neuron-model")).NeuronModel(viewer) as Model<never>;
  else if (kind === "synapse") m = new (await import("./synapse-model")).SynapseModel(viewer) as Model<never>;
  else m = new (await import("./receptor-model")).ReceptorModel(viewer) as Model<never>;
  return m as unknown as Model<ModelStates[K]>;
}
