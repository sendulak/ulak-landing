import { BufferAttribute, BufferGeometry } from 'three';

/** Sculpted in Blender by tools/clay/sculpt.py. */
export type PartName =
  | 'strip' | 'strip2' | 'panel' | 'panel2' | 'pill' | 'sheet' | 'hills' | 'disc' | 'pocket' | 'flap'
  | 'block' | 'ball' | 'arch' | 'toggle' | 'knob' | 'leaf' | 'body' | 'head';

interface Entry {
  at: number;
  verts: number;
  index: number;
  size: number;
}

const FILE = '/clay-parts.bin.gz';
const parts = new Map<string, BufferGeometry>();
let loading: Promise<void> | undefined;

async function load(): Promise<void> {
  const response = await fetch(FILE);
  if (!response.ok) throw new Error(`Could not load ${FILE}`);
  let data = await response.arrayBuffer();
  // Some servers unpack .gz files on the way, so check before unpacking.
  const start = new Uint8Array(data, 0, 2);
  if (start[0] === 0x1f && start[1] === 0x8b) {
    data = await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  }
  const headerSize = new DataView(data).getUint32(0, true);
  const header: Record<string, Entry> = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 4, headerSize)));
  for (const [name, { at, verts, index, size }] of Object.entries(header)) {
    const from = 4 + headerSize + at;
    const packed = new Int16Array(data, from, verts * 4);
    const turned = new Int8Array(data, from + verts * 8, verts * 4);
    const position = new Float32Array(verts * 3);
    const normal = new Float32Array(verts * 3);
    for (let i = 0; i < verts * 3; i++) {
      const packedAt = Math.floor(i / 3) * 4 + (i % 3);
      position[i] = (packed[packedAt] / 32767) * size;
      normal[i] = turned[packedAt] / 127;
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(position, 3));
    geometry.setAttribute('normal', new BufferAttribute(normal, 3));
    geometry.setIndex(new BufferAttribute(new Uint16Array(data, from + verts * 12, index), 1));
    parts.set(name, geometry);
  }
}

/** Fetches every part once, however many scenes ask. */
export const loadParts = (): Promise<void> => (loading ??= load());

/** A shared geometry. Clone it before changing it. */
export function part(name: PartName): BufferGeometry {
  const geometry = parts.get(name);
  if (!geometry) throw new Error(`Clay part "${name}" is not loaded`);
  return geometry;
}
