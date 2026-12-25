import { BufferAttribute, BufferGeometry, Color, MeshPhysicalMaterial, type ColorRepresentation, type MeshPhysicalMaterialParameters } from 'three';

/** Corner radius of the unit block. Smaller blocks shrink it to fit. */
export const CORNER = 0.17;

interface BlockOptions {
  depth: number;
  /** Radius of the rolled edge. The sides above and below it stay upright. */
  edge?: number;
  cornerSteps?: number;
  edgeSteps?: number;
}

/**
 * A plain 1 by 1 slab for the small emails, where sculpted detail would not show. Its back sits at z = 0.
 * Every vertex belongs to a corner, so a block can take any size by moving corners, with no rebuild.
 */
export function clayBlock({ depth, edge = 0.07, cornerSteps = 3, edgeSteps = 2 }: BlockOptions): BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const index: number[] = [];
  const ring = 4 * (cornerSteps + 1);
  const rows: number[] = [];
  for (let j = 0; j <= edgeSteps; j++) rows.push(-Math.PI / 2 + (j / edgeSteps) * (Math.PI / 2));
  for (let j = 0; j <= edgeSteps; j++) rows.push((j / edgeSteps) * (Math.PI / 2));
  rows.forEach((lift, j) => {
    const reach = CORNER - edge + edge * Math.cos(lift);
    const z = (j <= edgeSteps ? edge : depth - edge) + edge * Math.sin(lift);
    for (let corner = 0; corner < 4; corner++) {
      const sx = corner === 0 || corner === 3 ? 1 : -1;
      const sy = corner < 2 ? 1 : -1;
      for (let k = 0; k <= cornerSteps; k++) {
        const angle = (corner + k / cornerSteps) * (Math.PI / 2);
        const dx = Math.cos(angle);
        const dy = Math.sin(angle);
        positions.push(sx * (0.5 - CORNER) + dx * reach, sy * (0.5 - CORNER) + dy * reach, z);
        normals.push(dx * Math.cos(lift), dy * Math.cos(lift), Math.sin(lift));
      }
    }
  });
  const last = rows.length - 1;
  for (let j = 0; j < last; j++) {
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
  const top = last * ring;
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

/** How far a sculpted block's corners reach in. They keep their shape when it resizes. */
const KEEP = 0.2;

/** A sculpted block that can change size every frame. Only the stretch between its corners moves. */
export class ResizableBlock {
  readonly geometry: BufferGeometry;
  /** Height of the highest lump, so print can lie on top. */
  readonly top: number;
  private rest: Float32Array;
  private halfW: number;
  private halfH: number;

  constructor(source: BufferGeometry) {
    this.geometry = source.clone();
    this.rest = new Float32Array(source.attributes.position.array);
    source.computeBoundingBox();
    const box = source.boundingBox;
    if (!box) throw new Error('Empty clay part');
    this.halfW = (box.max.x - box.min.x) / 2;
    this.halfH = (box.max.y - box.min.y) / 2;
    this.top = box.max.z;
  }

  resize(w: number, h: number): void {
    const position = this.geometry.attributes.position;
    const keep = Math.min(KEEP, w / 2, h / 2);
    const place = (value: number, half: number, size: number): number => {
      const inner = half - KEEP;
      const away = Math.abs(value);
      const moved = away > inner ? size / 2 - keep + (away - inner) * (keep / KEEP) : (away / inner) * (size / 2 - keep);
      return Math.sign(value) * moved;
    };
    for (let i = 0; i < position.count; i++) {
      position.setXY(i, place(this.rest[i * 3], this.halfW, w), place(this.rest[i * 3 + 1], this.halfH, h));
    }
    position.needsUpdate = true;
    this.geometry.computeBoundingSphere();
  }
}

const NOISE = /* glsl */ `
  varying vec3 vClay;
  uniform mat3 normalMatrix;
  float clayHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float clayNoise(vec3 x) {
    vec3 i = floor(x); vec3 f = fract(x); f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    return mix(
      mix(mix(clayHash(i), clayHash(i + vec3(1, 0, 0)), f.x), mix(clayHash(i + vec3(0, 1, 0)), clayHash(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(clayHash(i + vec3(0, 0, 1)), clayHash(i + vec3(1, 0, 1)), f.x), mix(clayHash(i + vec3(0, 1, 1)), clayHash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
  }
  // The big lumps are sculpted. This adds soft dents, smears dragged one way and fine grain.
  float clayHeight(vec3 p) {
    return clayNoise(p * 3.1 + 7.0) * 0.018 + clayNoise(p * vec3(6.0, 11.0, 9.0) + 31.0) * 0.009 + clayNoise(p * 46.0) * 0.0022;
  }`;

/** Dry, hand-pressed modelling clay. The dents are shaded, so any geometry can use it. */
export function clayMaterial(color: ColorRepresentation, extra: MeshPhysicalMaterialParameters = {}): MeshPhysicalMaterial {
  const material = new MeshPhysicalMaterial({
    color,
    roughness: 0.88,
    sheen: 0.25,
    sheenRoughness: 0.7,
    sheenColor: new Color(1, 0.93, 0.86),
    ...extra,
  });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vClay;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvClay = position;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${NOISE}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= 0.95 + 0.1 * clayNoise(vClay * 2.3 + 3.0);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        float clayAt = clayHeight(vClay);
        vec3 slope = vec3(clayHeight(vClay + vec3(0.012, 0, 0)), clayHeight(vClay + vec3(0, 0.012, 0)), clayHeight(vClay + vec3(0, 0, 0.012))) - clayAt;
        slope = normalMatrix * (slope / 0.012);
        normal = normalize(normal - 0.55 * (slope - dot(slope, normal) * normal));`);
  };
  return material;
}
