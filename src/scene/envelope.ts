import { CanvasTexture, Group, Mesh, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace, type BufferGeometry } from 'three';
import { clayMaterial, ResizableBlock } from './clay';
import { groundShadow } from './groundShadow';
import { loadParts, part, type PartName } from './parts';
import { lerp, smooth, Spring } from './spring';
import { createStage, reducedMotion } from './stage';
import { token } from './tokens';

const W = 3.3;
const H = 2.15;
const POCKET_Z = 0.36;

function wordmark(): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.font = '700 150px "Instrument Sans Variable", sans-serif';
    ctx.letterSpacing = '-0.05em';
    ctx.fillStyle = 'white';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillText('ulak', 256, 128);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** The finished email slides in, the flap closes, and it lifts off. */
export async function createEnvelope(canvas: HTMLCanvasElement, trigger: HTMLElement): Promise<void> {
  await Promise.all([loadParts(), document.fonts.load('700 40px "Instrument Sans Variable"')]);
  const blue = token('blue');
  const paper = (scale: number) => clayMaterial(blue.clone().multiplyScalar(scale));
  const block = (from: PartName, w: number, h: number, depth: number): BufferGeometry => {
    const clay = new ResizableBlock(part(from));
    clay.resize(w, h);
    return clay.geometry.scale(1, 1, depth / clay.top);
  };
  const group = new Group();
  const add = (mesh: Mesh, parent: Group = group): Mesh => {
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  add(new Mesh(block('panel', W, H, 0.34), paper(0.8)));
  const letter = new Group();
  add(new Mesh(block('panel2', W - 0.42, H - 0.24, 0.14), clayMaterial(token('cream'))), letter);
  const strips: [string, number, number, number][] = [['marigold', 0.6, 0.34, 2.4], ['coral', 0.24, 0.14, 2.4], ['sky', 0.02, 0.14, 1.8]];
  for (const [name, y, h, w] of strips) {
    const strip = add(new Mesh(block('strip', w, h, 0.1), clayMaterial(token(name))), letter);
    strip.position.set((w - 2.4) / 2, y, 0.1);
  }
  group.add(letter);
  const y = H / 2;
  const pocket = add(new Mesh(part('pocket'), paper(1)));
  pocket.position.z = POCKET_Z;
  const hinge = new Group();
  hinge.position.y = y;
  add(new Mesh(part('flap'), paper(1.14)), hinge);
  group.add(hinge);
  const mark = new Mesh(new PlaneGeometry(1.1, 0.55), new MeshStandardMaterial({ map: wordmark(), transparent: true, roughness: 0.7 }));
  mark.position.set(0.94, -0.7, POCKET_Z + 0.324);
  group.add(mark);
  const ground = groundShadow(4.6, 1.8, -1.85);

  const still = reducedMotion();
  let clock = still ? 10 : 0;
  let running = still;
  let landed = still;
  const nudge = new Spring(0, 60, 10);
  /** Clay gives a little when the flap lands, then settles. */
  const squash = new Spring(0, 110, 9);

  const stage = createStage(canvas, (dt, time) => {
    if (running) clock += dt;
    const slide = smooth(0.15, 1.35, clock);
    const close = smooth(1.05, 2.0, clock);
    const rise = smooth(1.75, 3.3, clock);
    if (!landed && close > 0.97) {
      landed = true;
      squash.velocity = 1.5;
    }
    letter.position.set(0, lerp(1.7, 0, slide), 0.25);
    hinge.rotation.x = lerp(-Math.PI * 0.94, 0, close);
    hinge.position.z = lerp(0.1, POCKET_Z + 0.16, close);
    const push = nudge.step(dt);
    const give = squash.step(dt);
    const breathe = Math.sin(time * 1.1) * rise;
    group.scale.set(1 + give * 0.5, 1 - give * 0.6, 1 - give);
    group.rotation.set(lerp(-0.42, -0.2, rise) + breathe * 0.02, lerp(0.16, -0.42, rise), lerp(-0.04, 0.16, rise) + Math.sin(time * 0.7) * 0.015 * rise);
    group.position.set(push * 0.4, lerp(-0.6, 0, rise) + breathe * 0.07 + push * 0.24, 0);
    ground.material.opacity = lerp(0.36, 0.26, rise) - breathe * 0.03;
  }, (w, h) => {
    const fit = Math.min(w / 5, h / 4.7);
    stage.camera.position.z = h / fit / (2 * Math.tan((stage.camera.fov * Math.PI) / 360));
  });
  stage.scene.add(group, ground);
  stage.measure();
  await stage.warm();
  new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    running = true;
    observer.disconnect();
  }, { threshold: 0.6 }).observe(canvas);
  trigger.addEventListener('pointerenter', () => (nudge.target = 1));
  trigger.addEventListener('pointerleave', () => (nudge.target = 0));
}
