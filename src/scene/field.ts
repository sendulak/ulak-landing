import { InstancedBufferAttribute, InstancedMesh, Matrix4 } from 'three';
import { clayBlock, clayMaterial, CORNER } from './clay';
import { token } from './tokens';

type Rect = [x: number, y: number, w: number, h: number];

const CELL_X = 4.1;
const CELL_Y = 5.4;
const EMAIL_H = 4.45;
const DEPTH = 0.34;
const stocks = ['marigold', 'sky', 'lilac', 'moss', 'coral', 'blue'];

const blank: Rect[] = [
  [0, 0, 3.3, 4.75],
  [0, 1.91, 3, 0.62],
  [0, 0.81, 3, 1.35],
  [0, -0.55, 3, 1.12],
  [0, -1.45, 1.9, 0.46],
  [0, -2.0, 3, 0.42],
];

/** Stacks the five blocks in a new order with new sizes, so no two neighbours match. */
function personal(random: () => number): Rect[] {
  const order = [1, 2, 3, 4].sort(() => random() - 0.5);
  if (order[0] === 4) order.reverse();
  const weights = [0, 0.35 + random() * 0.4, 0.8 + random() * 1.5, 0.5 + random() * 1.1, 0.35 + random() * 0.4];
  const total = weights.reduce((a, b) => a + b, 0) + 0.12 * 4 + 0.3;
  const scale = EMAIL_H / total;
  const out: Rect[] = [[0, 0, 3.3, 4.75]];
  let cursor = EMAIL_H / 2;
  for (const id of order) {
    const h = weights[id] * scale;
    const w = id === 4 ? 1.3 + random() * 1.7 : id === 3 ? 2.1 + random() * 0.9 : 3;
    out[id] = [id === 4 || id === 3 ? (random() < 0.5 ? (w - 3) / 2 : 0) : 0, cursor - h / 2, w, h];
    cursor -= h + 0.12 * scale;
  }
  out[5] = [0, cursor - 0.13, 3, 0.26];
  return out;
}

function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Hundreds of small emails drawn in one call. All movement happens in the vertex shader. */
export function createField(cols: number, rows: number) {
  const uniforms = { uGrow: { value: 0 }, uWave: { value: 0 }, uTime: { value: 0 } };
  const emails: [number, number][] = [];
  for (let c = -Math.floor(cols / 2); c <= Math.floor(cols / 2); c++) {
    for (let r = -Math.floor(rows / 2); r <= Math.floor(rows / 2); r++) if (c || r) emails.push([c, r]);
  }
  const count = emails.length * 6;
  const cell = new Float32Array(count * 4);
  const from = new Float32Array(count * 4);
  const to = new Float32Array(count * 4);
  const colorFrom = new Float32Array(count * 3);
  const colorTo = new Float32Array(count * 3);
  const depth = new Float32Array(count);
  const white = token('page');
  const gray = token('clay');
  const palette = stocks.map((s) => ({ base: token(`${s}-tint`).lerp(token(s), 0.3), mid: token(s), ink: token(`${s}-ink`) }));
  const random = seeded(4217);
  let i = 0;
  let previous = -1;
  for (const [c, r] of emails) {
    let pick = Math.floor(random() * palette.length);
    if (pick === previous) pick = (pick + 1) % palette.length;
    previous = pick;
    const p = palette[pick];
    const target = personal(random);
    const delay = random();
    const inks = [p.base, p.mid, p.mid, white, p.ink, white];
    for (let b = 0; b < 6; b++, i++) {
      cell.set([c * CELL_X, r * CELL_Y, Math.hypot(c * CELL_X, r * CELL_Y), delay], i * 4);
      from.set(blank[b], i * 4);
      to.set(target[b], i * 4);
      (b === 0 ? gray : white).toArray(colorFrom, i * 3);
      inks[b].toArray(colorTo, i * 3);
      depth[i] = b;
    }
  }
  const geometry = clayBlock({ depth: DEPTH, cornerSteps: 2, edgeSteps: 4 });
  geometry.setAttribute('aCell', new InstancedBufferAttribute(cell, 4));
  geometry.setAttribute('aFrom', new InstancedBufferAttribute(from, 4));
  geometry.setAttribute('aTo', new InstancedBufferAttribute(to, 4));
  geometry.setAttribute('aColorFrom', new InstancedBufferAttribute(colorFrom, 3));
  geometry.setAttribute('aColorTo', new InstancedBufferAttribute(colorTo, 3));
  geometry.setAttribute('aDepth', new InstancedBufferAttribute(depth, 1));

  const material = clayMaterial('white');
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec4 aCell; attribute vec4 aFrom; attribute vec4 aTo;
        attribute vec3 aColorFrom; attribute vec3 aColorTo; attribute float aDepth;
        uniform float uGrow; uniform float uWave; uniform float uTime;
        varying vec3 vPaper; varying float vShade;
        float turnOf() {
          float start = aCell.z / 62.0 * 0.72 + aCell.w * 0.08;
          return smoothstep(start, start + 0.24, uWave);
        }
        vec3 tilt(vec3 p, float a) { float s = sin(a); float c = cos(a); return vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c); }`)
      .replace('#include <beginnormal_vertex>', `
        float turn = turnOf();
        float swell = sin(turn * 3.14159265);
        float angle = swell * 0.55;
        vec3 objectNormal = tilt(normal, angle);`)
      .replace('#include <begin_vertex>', `
        // Blocks melt from one layout into the next. Each rises to its own height, so none collide.
        vec4 rect = mix(aFrom, aTo, turn);
        vPaper = mix(aColorFrom, aColorTo, smoothstep(0.25, 0.75, turn));
        vShade = mix(0.72, 1.0, smoothstep(0.0, ${DEPTH.toFixed(2)}, position.z));
        float grow = smoothstep(0.0, 0.35, uGrow - aCell.z / 62.0 * 0.65);
        vec2 side = sign(position.xy);
        float radius = min(${CORNER.toFixed(2)}, min(rect.z, rect.w) * 0.5);
        vec2 local = (position.xy - side * ${(0.5 - CORNER).toFixed(2)}) * (radius / ${CORNER.toFixed(2)});
        vec2 spot = side * (rect.zw * 0.5 - radius) + local + rect.xy;
        vec3 transformed = vec3(spot * (1.0 - swell * 0.06), position.z * (1.0 + swell * 0.5) + min(aDepth, 1.0) * 0.2 + aDepth * swell * 0.3);
        transformed = tilt(transformed, angle) * grow;
        transformed.xy += aCell.xy;
        transformed.z += swell * 1.5 + sin(uTime * 0.7 + aCell.x * 0.3 + aCell.y * 0.2) * 0.12 * grow - (1.0 - grow) * 1.5;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vPaper; varying float vShade;')
      .replace('#include <color_fragment>', 'diffuseColor.rgb = vPaper * vShade;');
  };
  const mesh = new InstancedMesh(geometry, material, count);
  const identity = new Matrix4();
  for (let n = 0; n < count; n++) mesh.setMatrixAt(n, identity);
  mesh.frustumCulled = false;
  mesh.visible = false;
  return {
    mesh,
    set(grow: number, wave: number, time: number): void {
      uniforms.uGrow.value = grow;
      uniforms.uWave.value = wave;
      uniforms.uTime.value = time;
      mesh.visible = grow > 0.001;
    },
    dispose(): void {
      geometry.dispose();
      material.dispose();
      mesh.dispose();
    },
  };
}
