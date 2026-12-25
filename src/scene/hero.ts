import { Group, Vector3 } from 'three';
import { createField } from './field';
import type { EmailState, LayerId } from './emailState';
import { groundShadow } from './groundShadow';
import { HeroEmail } from './heroEmail';
import { loadParts } from './parts';
import { createProps } from './props';
import { clamp01, lerp, smooth, Spring } from './spring';
import { createStage, reducedMotion } from './stage';

export interface HeroElements {
  track: HTMLElement;
  canvas: HTMLCanvasElement;
  anchor: HTMLElement;
  /** The headline and buttons. Props stand in the room left below them. */
  copy: HTMLElement;
  labels: HTMLElement[];
  /** Called with the eased scroll position, so the page moves with the scene. */
  onProgress: (progress: number) => void;
}

const HERO_TILT = { x: -0.9, z: 0.3 };
const FIELD_TILT = { x: -0.62, z: 0.16 };

export async function createHero(elements: HeroElements, initial: EmailState) {
  const { track, canvas, anchor, copy, labels, onProgress } = elements;
  await Promise.all([loadParts(), document.fonts.load('700 40px "Instrument Sans Variable"')]);
  const small = innerWidth < 768;
  const email = new HeroEmail(initial);
  const field = createField(small ? 13 : 23, small ? 15 : 19);
  const world = new Group();
  world.add(email.group, field.mesh);
  const ground = groundShadow(6.4, 4.2, -2.1);
  ground.position.x = 0.5;

  const props = createProps();

  const open = new Spring(reducedMotion() ? 1 : 0, 46, 9);
  open.target = 1;
  const pointerX = new Spring(0, 40, 12);
  const pointerY = new Spring(0, 40, 12);
  const point = new Vector3();
  let box = { x: 0, y: 0, w: 1, h: 1 };
  let view = { w: 1, h: 1 };
  let floor = 0;
  let wide = false;
  let progress = -1;

  /** Wheels and trackpads scroll in steps. The scene glides after them. */
  const readScroll = (dt: number): void => {
    const range = track.offsetHeight - canvas.clientHeight;
    const target = range > 40 && !reducedMotion() ? clamp01(-track.getBoundingClientRect().top / range) : 0;
    const next = progress < 0 ? target : lerp(progress, target, 1 - Math.exp(-dt * 12));
    const settled = Math.abs(target - next) < 0.0002 ? target : next;
    if (settled !== progress) onProgress(settled);
    progress = settled;
  };

  const placeLabels = (alpha: number): void => {
    for (const label of labels) {
      label.style.opacity = String(alpha);
      if (alpha <= 0) continue;
      email.edge(label.dataset.layer as LayerId, point).project(stage.camera);
      const x = (point.x * 0.5 + 0.5) * view.w;
      const y = (-point.y * 0.5 + 0.5) * view.h;
      label.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-100%, -50%)`;
    }
  };

  const frame = (dt: number, time: number): void => {
    readScroll(dt);
    const p = progress;
    const pull = smooth(0.04, 0.72, p);
    const facing = smooth(0.05, 0.6, p);
    const blank = smooth(0.08, 0.18, p) - smooth(0.46, 0.52, p);
    open.step(dt);
    const opened = Math.max(0, open.value) * (1 - smooth(0, 0.17, p));
    email.step(dt, time, opened, blank);
    field.set(smooth(0.07, 0.55, p), clamp01((p - 0.46) / 0.46), time);

    const px = pointerX.step(dt) * (1 - facing * 0.7);
    const py = pointerY.step(dt) * (1 - facing * 0.7);
    world.rotation.set(
      lerp(HERO_TILT.x, FIELD_TILT.x, facing) + py * 0.07,
      px * 0.1,
      lerp(HERO_TILT.z, FIELD_TILT.z, facing) + Math.sin(time * 0.45) * 0.012,
    );
    world.position.y = lerp(small ? -0.7 : -0.6, 0, facing) + Math.sin(time * 0.8) * 0.04 * (1 - facing);

    const fit = Math.min(box.w / 4.35, box.h / (small ? 5.7 : 5));
    const heroDistance = view.h / fit / (2 * Math.tan((stage.camera.fov * Math.PI) / 360));
    // Easing the zoom by ratio keeps its speed even from close up to far away.
    const far = small ? 58 : 66;
    stage.camera.position.set(0, 0, heroDistance * (far / heroDistance) ** pull);
    stage.camera.setViewOffset(
      view.w, view.h,
      lerp(view.w / 2 - box.x, 0, facing),
      lerp(view.h / 2 - box.y, 0, facing),
      view.w, view.h,
    );
    props.place({ view, box, fit, floor, wide }, 1 - smooth(0.01, 0.13, p), open.value, time);
    ground.material.opacity = 0.34 * (1 - smooth(0.04, 0.2, p));
    world.updateMatrixWorld();
    stage.camera.updateMatrixWorld();
    placeLabels((1 - smooth(0.0, 0.07, p)) * smooth(0.7, 0.95, open.value));
  };

  const resize = (w: number, h: number): void => {
    view = { w, h };
    const c = canvas.getBoundingClientRect();
    const a = anchor.getBoundingClientRect();
    box = { x: a.left - c.left + a.width / 2, y: a.top - c.top + a.height / 2, w: a.width, h: a.height };
    wide = innerWidth >= 1280;
    floor = h - (copy.getBoundingClientRect().bottom - c.top);
  };

  const stage = createStage(canvas, frame, resize);
  stage.scene.add(world, ground, props.group);
  if (!reducedMotion() && matchMedia('(pointer: fine)').matches) {
    addEventListener('pointermove', (event) => {
      pointerX.target = (event.clientX / innerWidth) * 2 - 1;
      pointerY.target = (event.clientY / innerHeight) * 2 - 1;
    }, { passive: true });
  }
  stage.measure();
  field.set(1, 0, 0);
  await stage.warm();
  if (reducedMotion()) stage.still();
  new ResizeObserver(stage.measure).observe(anchor);

  return {
    setState(state: EmailState): void {
      const instant = reducedMotion();
      email.setState(state, instant);
      if (instant) stage.still();
      else open.velocity -= 2.6;
    },
  };
}
