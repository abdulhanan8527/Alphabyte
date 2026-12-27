/**
 * One-off asset pipeline for the hero mascot.
 *
 * BrandBot (npm `brandbot`, MIT code) ships the NEXBOT character as glTF JSON
 * inside a JS module. The model itself is CC0 1.0 / public domain — see
 * public/models/ROBOT-LICENSE.md for provenance and credits.
 *
 * This script extracts that JSON to a self-contained .gltf so the
 * @gltf-transform/cli can convert it into a quantized, meshopt-compressed .glb
 * (~938 KB gzip as a JS module -> a few hundred KB as a binary asset).
 *
 *   node scripts/extract-robot-model.mjs
 *
 * The Alphabyte mascot is seated at the hero desk and always renders upper-body
 * only (BrandBot's `legs: false` mode hides the `Bottom` node), so that subtree
 * plus the exporter's leftover camera/light nodes are detached here and then
 * garbage-collected by `gltf-transform prune`. That keeps node names intact for
 * the rig (`Head`, `Head 2`, `Neck`, `Body`, `Top_part`, `arm`, `forearm`,
 * `elbow`, `Hand`) while cutting the downloaded bytes.
 *
 * It is a build-time tool only: nothing here ships to the browser, and the
 * generated .glb is what the site actually loads.
 */
import { mkdir, writeFile } from "node:fs/promises";
import source from "brandbot/model";

const tmpDir = new URL("./.tmp/", import.meta.url);
const outFile = new URL("./.tmp/nexbot.gltf", import.meta.url);

/** Deep-copy so the published module object is never mutated. */
const model = JSON.parse(JSON.stringify(source));
const nodes = model.nodes ?? [];
const byName = (name) => nodes.findIndex((n) => n?.name === name);

/* Detach subtrees we never render (legs/pelvis, exporter camera + light). */
const dropped = [];
for (const name of ["Bottom", "Camera 2", "Point Light"]) {
  const index = byName(name);
  if (index === -1) continue;
  for (const node of nodes) {
    if (!node?.children) continue;
    const at = node.children.indexOf(index);
    if (at !== -1) node.children.splice(at, 1);
  }
  dropped.push(`${name} (#${index})`);
}

await mkdir(tmpDir, { recursive: true });
await writeFile(outFile, JSON.stringify(model));

const byteLength = (model.buffers ?? []).reduce((n, b) => n + (b.byteLength ?? 0), 0);
const triangles = (model.meshes ?? []).reduce(
  (n, mesh) =>
    n +
    mesh.primitives.reduce(
      (p, prim) => (prim.indices == null ? p : p + (model.accessors[prim.indices].count ?? 0) / 3),
      0,
    ),
  0,
);

console.log(`wrote ${outFile.pathname}`);
console.log(`  detached: ${dropped.length ? dropped.join(", ") : "(none found)"}`);
console.log(`  meshes=${(model.meshes ?? []).length} nodes=${nodes.length}`);
console.log(`  buffer=${(byteLength / 1024 / 1024).toFixed(2)} MB triangles=${Math.round(triangles)}`);
