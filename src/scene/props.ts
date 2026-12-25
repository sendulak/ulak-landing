import { Group } from 'three';
import { groundShadow } from './groundShadow';
import { arch, ball, sitter, toggle } from './shapes';
import { clamp01 } from './spring';

interface Room {
  view: { w: number; h: number };
  /** The email's area on the page, by its middle. */
  box: { x: number; y: number; w: number; h: number };
  /** Page pixels per scene unit. */
  fit: number;
  /** Free pixels under the headline block. */
  floor: number;
  wide: boolean;
}

/** Leans the floor towards the camera, so tops and shadows show. */
const LEAN = 0.24;

/** Clay objects standing along the bottom of the hero. */
export function createProps() {
  const group = new Group();
  const items = [
    { object: sitter(), x: 0, size: 0.84, turn: 0.35, wait: 0 },
    { object: arch(), x: 0, size: 1, turn: -0.12, wait: 0.1 },
    { object: ball(), x: 0, size: 1, turn: 0, wait: 0.22 },
    { object: toggle(), x: 0, size: 1, turn: 0.12, wait: 0.16 },
  ];
  const [person, bridge, sphere, control] = items;
  const shadows: [object: Group, width: number, depth: number][] = [[person.object, 2.3, 1.9], [bridge.object, 3, 1.5], [sphere.object, 1.1, 0.95], [control.object, 2.6, 1.1]];
  for (const [object, width, depth] of shadows) {
    const shadow = groundShadow(width, depth, 0.01, 0);
    // The light comes from the front left.
    shadow.position.set(width * 0.07, 0.01, -0.08);
    shadow.material.opacity = 0.62;
    object.add(shadow);
  }
  group.add(...items.map((item) => item.object));
  group.rotation.x = LEAN;

  return {
    group,
    /** Puts the props in the free space, whatever the window size. */
    place({ view, box, fit, floor: free, wide }: Room, shown: number, open: number, time: number): void {
      const tall = Math.min(free - 40, 230);
      group.visible = wide && tall > 90 && shown > 0.001;
      if (!group.visible) return;
      const unit = tall / 1.95 / fit;
      const at = (px: number): number => (px - box.x) / fit;
      group.position.set(0, (box.y - (view.h - tall * 0.32)) / fit, 0);
      const right = view.w - Math.max(56, (view.w - 1376) / 2 + 56);
      person.x = at(box.x - box.w / 2 - tall * 0.55);
      bridge.x = at(right - tall * 0.62);
      sphere.x = at(right - tall * 0.05);
      control.x = at(right - tall * 1.75);
      bridge.object.position.z = -0.5 * unit;
      sphere.object.position.z = 0.45 * unit;
      control.object.position.z = 0.35 * unit;
      for (const item of items) {
        const grown = clamp01((open - item.wait) / 0.75) * shown;
        item.object.position.x = item.x;
        item.object.rotation.y = item.turn + Math.sin(time * 0.6 + item.wait * 20) * 0.03;
        item.object.scale.setScalar(Math.max(0.0001, unit * item.size * grown));
      }
    },
  };
}
