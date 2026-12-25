import {
  BufferAttribute, BufferGeometry, Color, ExtrudeGeometry, MeshPhysicalMaterial, Shape, Vector2,
  type ColorRepresentation, type MeshPhysicalMaterialParameters,
} from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

/** Corner radius of the unit block. Smaller blocks shrink it to fit. */
export const CORNER = 0.24;

interface BlockOptions {
  depth: number;
  /** How far the rounded edge reaches in from the side. */
  edge?: number;
  cornerSteps?: number;
  edgeSteps?: number;
}

/**
 * A 1 by 1 pillow of clay. Its back sits at z = 0.
 * Every vertex belongs to a corner, so a block can take any size by moving corners, with no rebuild.
 */
export function clayBlock({ depth, edge = 0.15, cornerSteps = 7, edgeSteps = 10 }: BlockOptions): BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const index: number[] = [];
  const half = depth / 2;
  const ring = 4 * (cornerSteps + 1);
  for (let j = 0; j <= edgeSteps; j++) {
    const lift = (j / edgeSteps - 0.5) * Math.PI;
    const reach = CORNER - edge + edge * Math.cos(lift);
    for (let corner = 0; corner < 4; corner++) {
      const sx = corner === 0 || corner === 3 ? 1 : -1;
      const sy = corner < 2 ? 1 : -1;
      for (let k = 0; k <= cornerSteps; k++) {
        const angle = (corner + k / cornerSteps) * (Math.PI / 2);
        const dx = Math.cos(angle);
        const dy = Math.sin(angle);
        positions.push(sx * (0.5 - CORNER) + dx * reach, sy * (0.5 - CORNER) + dy * reach, half + half * Math.sin(lift));
        const out = Math.cos(lift) / edge;
        const up = Math.sin(lift) / half;
        const length = Math.hypot(out, up);
        normals.push((dx * out) / length, (dy * out) / length, up / length);
      }
    }
  }
  for (let j = 0; j < edgeSteps; j++) {
    for (let k = 0; k < ring; k++) {
      const next = (k + 1) % ring;
      const a = j * ring + k;
      const b = j * ring + next;
      index.push(a, b, b + ring, a, b + ring, a + ring);
    }
  }
  const back = positions.length / 3;
  positions.push(0, 0, 0, 0, 0, depth);
  normals.push(0, 0, -1, 0, 0, 1);
  const top = edgeSteps * ring;
  for (let k = 0; k < ring; k++) {
    const next = (k + 1) % ring;
    index.push(back, next, k, back + 1, top + k, top + next);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
  geometry.setAttribute('normal', new BufferAttribute(new Float32Array(normals), 3));
  geometry.setIndex(index);
  return geometry;
}

/** A clay block that can change size every frame. */
export class ResizableBlock {
  readonly geometry: BufferGeometry;
  private unit: Float32Array;

  constructor(options: BlockOptions) {
    this.geometry = clayBlock(options);
    this.unit = new Float32Array(this.geometry.attributes.position.array);
  }

  resize(w: number, h: number): void {
    const position = this.geometry.attributes.position;
    const radius = Math.min(CORNER, w / 2, h / 2);
    const scale = radius / CORNER;
    const inner = 0.5 - CORNER;
    for (let i = 0; i < position.count; i++) {
      const x = this.unit[i * 3];
      const y = this.unit[i * 3 + 1];
      const sx = Math.sign(x);
      const sy = Math.sign(y);
      position.setXY(i, sx * (w / 2 - radius) + (x - sx * inner) * scale, sy * (h / 2 - radius) + (y - sy * inner) * scale);
    }
    position.needsUpdate = true;
    this.geometry.computeBoundingSphere();
  }
}

/** Any outline as soft clay, with its corners rounded off. Its back sits at z = 0. */
export function clayShape(points: [number, number][], corner: number, depth: number): BufferGeometry {
  const shape = new Shape();
  const at = points.map(([x, y]) => new Vector2(x, y));
  at.forEach((point, i) => {
    const before = at[(i + at.length - 1) % at.length];
    const after = at[(i + 1) % at.length];
    const cut = Math.min(corner, point.distanceTo(before) / 2.2, point.distanceTo(after) / 2.2);
    const from = point.clone().add(before.clone().sub(point).setLength(cut));
    const to = point.clone().add(after.clone().sub(point).setLength(cut));
    if (i) shape.lineTo(from.x, from.y);
    else shape.moveTo(from.x, from.y);
    shape.quadraticCurveTo(point.x, point.y, to.x, to.y);
  });
  shape.closePath();
  const edge = depth * 0.49;
  const extruded = new ExtrudeGeometry(shape, {
    depth: depth - edge * 2,
    bevelEnabled: true,
    bevelSize: edge,
    bevelOffset: -edge,
    bevelThickness: edge,
    bevelSegments: 7,
    curveSegments: 10,
  });
  extruded.deleteAttribute('uv');
  extruded.deleteAttribute('normal');
  const geometry = mergeVertices(extruded, 1e-4);
  extruded.dispose();
  geometry.computeVertexNormals();
  geometry.translate(0, 0, edge);
  return geometry;
}

/** Matte clay with a soft bloom where the surface turns away. */
export function clayMaterial(color: ColorRepresentation, extra: MeshPhysicalMaterialParameters = {}): MeshPhysicalMaterial {
  return new MeshPhysicalMaterial({
    color,
    roughness: 0.58,
    clearcoat: 0.22,
    clearcoatRoughness: 0.5,
    sheen: 0.45,
    sheenRoughness: 0.45,
    sheenColor: new Color(1, 1, 1),
    ...extra,
  });
}
