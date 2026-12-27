# Hero mascot model — provenance & license

`alphabyte-robot.glb` is **not** an original Alphabyte asset. It is a derivative of
the **NEXBOT** character that ships bundled inside the npm package
[`brandbot`](https://www.npmjs.com/package/brandbot) (`brandbot@0.1.2`).

## Licenses

| Part | License | Holder | Commercial use |
|---|---|---|---|
| `brandbot` package code (rig, cursor-tracking, blink/gesture animation) | **MIT** | © 2026 Aidan Zarski | Allowed, with the MIT notice preserved |
| NEXBOT 3D character model | **CC0 1.0 Universal (public domain)** | Spline Community file | Allowed — use, modify, redistribute, no attribution required |

The model's CC0 status is documented by the upstream author in `brandbot`'s
`LICENSE`, quoting [Spline's community docs](https://docs.spline.design/doc/community-platform/docSaqY7mlFz)
("All the community files are licensed under CC0 1.0 Universal Deed"), with
archived evidence snapshots dated 2026-06-12:

- Source file: <https://community.spline.design/file/87343305-102d-4670-bb8e-38252064de27>
- <https://web.archive.org/web/20260612220813/https://docs.spline.design/basics/community-platform>
- <https://web.archive.org/web/20260612220949/https://community.spline.design/file/87343305-102d-4670-bb8e-38252064de27>
- CC0 1.0 deed: <https://creativecommons.org/publicdomain/zero/1.0/>

CC0 requires no attribution. Credit is preserved here voluntarily, and the MIT
notice for the `brandbot` code is retained in this file and in `package.json`
(`brandbot` is listed as a devDependency, used only by the asset pipeline below).

## How this file was generated

Build-time only — nothing from this pipeline ships to the browser except the
resulting `.glb`:

```bash
node scripts/extract-robot-model.mjs        # brandbot/model (glTF JSON) -> scripts/.tmp/nexbot.gltf
                                            # detaches the unused Bottom (legs/pelvis),
                                            # "Camera 2" and "Point Light" subtrees
npx gltf-transform prune    scripts/.tmp/nexbot.gltf scripts/.tmp/01.gltf
npx gltf-transform weld     scripts/.tmp/01.gltf     scripts/.tmp/02.gltf
npx gltf-transform simplify scripts/.tmp/02.gltf     scripts/.tmp/03.gltf --ratio 0.6 --error 0.0005
npx gltf-transform quantize scripts/.tmp/03.gltf     scripts/.tmp/04.gltf
npx gltf-transform meshopt  scripts/.tmp/04.gltf     public/models/alphabyte-robot.glb --level medium
```

Result: **355,656 bytes on disk / ~220 KB gzipped**, ~11k uploaded vertices,
`EXT_meshopt_compression` + `KHR_mesh_quantization` (decoded at runtime by
three's bundled `MeshoptDecoder`). The same geometry as a JS module inside
`brandbot` transfers at ~938 KB gzipped, so the conversion is a ~4.3× reduction.

Node names required by the rig are preserved by this chain (no `flatten`/`join`):
`Bot`, `Head`, `Head 2`, `Neck`, `Body`, `Top part`, `Hand LEFT`, `arm`,
`forearm`, `elbow`, `Hand`, `Cube 2`. GLTFLoader converts spaces to underscores
at load time (`Head_2`, `Top_part`, `Hand_LEFT`).
