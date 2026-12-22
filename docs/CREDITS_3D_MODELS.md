# 3D models: sources and licences

| What | Where | Source | Licence |
|---|---|---|---|
| Brain (all gyri, deep parts, brainstem, cerebellum, ventricles, optic nerves) | `public/models/brain-full-1.bin`, `public/models/brain-light-1.bin` | BodyParts3D 4.0, © The Database Center for Life Science (Japan), https://dbarchive.biosciencedbc.jp/en/bodyparts3d/ | Creative Commons Attribution 4.0 International (checked 23 Dec 2026 on the source's licence page). Commercial use and changes are allowed with credit. |

Credit line required by the source, word for word:

> BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International

Changes made: thinned, joined, shaded, repacked; the right side is the mirror
image of the left. The nucleus accumbens, ventral tegmental area and
substantia nigra have no shape in the source; they are simple shapes placed
where anatomy puts them. Rebuild: `scripts/models/build-brain.mjs`.

The neuron, synapse and receptor models are built from our own code.
