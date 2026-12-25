import { Group, Mesh } from 'three';
import { clayMaterial } from './clay';
import { part, type PartName } from './parts';
import { token } from './tokens';

function add(group: Group, name: PartName, color: string, x = 0, y = 0, z = 0): Mesh {
  const mesh = new Mesh(part(name), clayMaterial(token(color)));
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

/** Every prop stands on y = 0 and is about one unit tall. */
export function ball(): Group {
  const group = new Group();
  add(group, 'ball', 'apricot');
  return group;
}

export function arch(): Group {
  const group = new Group();
  add(group, 'arch', 'moss');
  return group;
}

export function toggle(): Group {
  const group = new Group();
  add(group, 'toggle', 'coral', 0, 0.41, 0);
  add(group, 'knob', 'cream', 0.38, 0.41, 0.23);
  return group;
}

/** A small figure sitting on a block, with a plant behind. */
export function sitter(): Group {
  const group = new Group();
  add(group, 'block', 'moss');
  for (const [lean, size, z] of [[1.0, 0.85, -0.3], [0.48, 1.08, -0.36], [-0.1, 1.2, -0.42]]) {
    const leaf = add(group, 'leaf', 'moss', -0.32, 0.55, z);
    leaf.rotation.z = lean;
    leaf.scale.setScalar(size);
  }
  const body = add(group, 'body', 'coral', 0.17, 0.83, 0.12);
  body.rotation.y = 0.2;
  const head = add(group, 'head', 'apricot', 0.17, 1.52, 0.13);
  head.rotation.y = 0.2;
  return group;
}
