import { Group, Mesh, type MeshPhysicalMaterial, type BufferGeometry } from 'three';
import { clayMaterial } from './clay';
import { part } from './parts';
import { token } from './tokens';

/** Two hills and a disc pressed onto the image block. At night they become hills and a moon. */
export class ClayPicture {
  readonly group = new Group();
  private hills: Mesh<BufferGeometry, MeshPhysicalMaterial>;
  private disc: Mesh<BufferGeometry, MeshPhysicalMaterial>;
  private day = { hills: token('blue'), disc: token('coral') };
  private night = { hills: token('sky'), disc: token('marigold') };
  private blank = token('cream');
  private hillsNow = this.day.hills.clone();
  private discNow = this.day.disc.clone();

  constructor(private z: number) {
    this.hills = new Mesh(part('hills'), clayMaterial(this.day.hills));
    this.disc = new Mesh(part('disc'), clayMaterial(this.day.disc));
    for (const mesh of [this.hills, this.disc]) mesh.castShadow = mesh.receiveShadow = true;
    this.group.add(this.hills, this.disc);
  }

  fit(w: number, h: number): void {
    const scale = Math.min(h / 1.32, w / 2.7);
    this.group.scale.setScalar(scale);
    this.group.position.z = this.z - 0.04;
    this.hills.position.set(-0.12, -0.48, 0);
    this.disc.position.set(0.8, 0.2, 0);
  }

  paint(night: boolean, blank: number, dt: number): void {
    const target = night ? this.night : this.day;
    const ease = 1 - Math.exp(-dt * 10);
    this.hillsNow.lerp(target.hills, ease);
    this.discNow.lerp(target.disc, ease);
    this.hills.material.color.copy(this.hillsNow).lerp(this.blank, blank);
    this.disc.material.color.copy(this.discNow).lerp(this.blank, blank);
    // Sinks into the block while every email is still blank.
    this.group.scale.z = this.group.scale.x * (1 - blank * 0.98);
  }

  dispose(): void {
    for (const mesh of [this.hills, this.disc]) {
      mesh.material.dispose();
    }
  }
}
