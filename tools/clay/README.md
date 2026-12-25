# Clay parts

`sculpt.py` models every clay piece on the site in Blender: email blocks, picture, envelope and props.
It writes `clay-parts.bin.gz`, which `src/scene/parts.ts` reads.

```sh
blender -b --factory-startup -P sculpt.py -- OUT_DIR          # meshes only
blender -b --factory-startup -P sculpt.py -- OUT_DIR render   # also a Cycles still
cp OUT_DIR/clay-parts.bin.gz ../../public/
```

Built with Blender 5.2. Email blocks resize in the browser, so keep their corners within 0.2 of the edge.
