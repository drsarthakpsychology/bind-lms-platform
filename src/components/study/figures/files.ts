/**
 * Which file draws which figure, so a page loads only the drawings it shows
 * (lazy-figure.tsx). All of them together are about 600 KB. A new figure needs
 * its id here; registry.test.ts fails and says so when one is missing.
 */
export const FIGURE_FILES = {
  "anatomy/body": "autonomic endocrine gut-brain hpa-axis pituitary",
  "anatomy/brain-base": "brain-inferior",
  "anatomy/brain-surface": "brain-lateral brain-medial",
  "anatomy/brainstem": "cerebellum medulla-section midbrain-section pons-section ras reflex-arc spinal-cord",
  "anatomy/cells": "glia myelin neuron neuron-types nmj synapse",
  "anatomy/chem": "amygdala-fear cholinergic-projections dopamine-pathways hypothalamus limbic-system noradrenaline-projections serotonin-projections sleep-centres",
  "anatomy/cortex": "arterial-territories brodmann circle-of-willis language-areas prefrontal",
  "anatomy/head": "brain-vesicles ect-placements eeg-10-20 tms",
  "anatomy/sections": "basal-ganglia basal-ganglia-circuit coronal-section hippocampus homunculus horizontal-section ventricles",
  "anatomy/senses": "auditory-pathway ear eye olfaction taste visual-pathway",
  "charts/classics": "maslow-pyramid working-memory-model multi-store-model eysenck-circle genogram-symbols copy-and-clock mhca-time-limits",
  "charts/clinical": "milestones-timeline mse-overview risk-assessment-flow mhca-admission-pathways pocso-reporting-flow pd-clusters delirium-dementia-depression",
  "charts/core-fields": "action-potential erikson-ladder kohlberg-ladder kelley-covariation emotion-theories panchakosha",
  "charts/course": "life-chart-bipolar life-chart-depression schizophrenia-phases",
  "charts/curves": "normal-curve-scales signal-detection roc-curve abab-design multiple-baseline factorial-interaction serial-position forgetting-curve yerkes-dodson stress-vulnerability reinforcement-schedules",
  "charts/eeg": "eeg-rhythms sleep-stage-eeg spike-wave hypnogram two-process-sleep",
  "charts/methods": "error-types-grid test-choice-tree reliability-validity-target",
  "charts/pharm": "receptor-families gpcr-scene ssri-synapse maoi-synapse tca-synapse antipsychotic-d2 d2-occupancy partial-agonist benzo-gabaa nmda-receptor lithium-neuron stimulant-synapse pk-single-dose pk-steady-state liver-cell-cyp",
  "charts/pharm2": "snri-synapse mood-stabiliser-targets d2-block-pathways lithium-levels clozapine-monitoring alcohol-withdrawal-timeline",
  "charts/studies": "pavlov-apparatus skinner-box strange-situation-room visual-cliff bobo-doll milgram-setup asch-cards muller-lyer ponzo ames-room harlow-mothers little-albert kanizsa-triangle stroop-card three-mountains conservation-liquid",
  "charts/therapy": "cbt-hot-cross-bun formulation-5ps attachment-styles panic-cycle ocd-ritual-vs-exposure window-of-tolerance defence-levels",
} as const;
export type FigureFile = keyof typeof FIGURE_FILES;

/** Two drawings of the same thing became one. The old id still works and draws the one that was kept. */
export const FIGURE_ALIAS: Record<string, string> = { "eeg-1020": "eeg-10-20", "ect-from-above": "ect-placements" };

const FILE_OF = new Map(Object.entries(FIGURE_FILES).flatMap(([file, ids]) => ids.split(" ").map((id) => [id, file as FigureFile] as const)));
export const figureFile = (id: string): FigureFile | undefined => FILE_OF.get(FIGURE_ALIAS[id] ?? id);
