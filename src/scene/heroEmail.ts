import { CanvasTexture, Color, Group, Mesh, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace, Vector3, type BufferGeometry, type MeshPhysicalMaterial } from 'three';
import { clayMaterial, ResizableBlock } from './clay';
import { ClayPicture } from './picture';
import { EMAIL_WIDTH, layoutEmail, type EmailState, type LayerId, type LayerSpec } from './emailState';
import { drawFace, PX } from './faces';
import { part, type PartName } from './parts';
import { lerp, smooth, Spring } from './spring';
import { token } from './tokens';

const DEPTH = 0.3;
const BASE_DEPTH = 0.34;
/** How far a resting block sinks into the sheet below it. */
const PRESS = 0.09;
/** Roughly how far the whole email leans back from the camera. */
const VIEW_TILT = -0.9;
const CANVAS_W = Math.ceil(EMAIL_WIDTH * PX);
const CANVAS_H = Math.ceil(1.9 * PX);

const SCULPT: Record<LayerId, PartName> = { header: 'strip', image: 'panel', text: 'panel2', button: 'pill', footer: 'strip2' };

class Layer {
  group = new Group();
  private canvas = document.createElement('canvas');
  private ctx: CanvasRenderingContext2D;
  private texture: CanvasTexture;
  private block: ResizableBlock;
  private body: Mesh<BufferGeometry, MeshPhysicalMaterial>;
  private face: Mesh<PlaneGeometry, MeshStandardMaterial>;
  private w: Spring;
  private h: Spring;
  private y: Spring;
  private rank: Spring;
  private lift = new Spring(0, 90, 11);
  private turn = 0;
  private turning = false;
  private color: Color;
  private targetColor: Color;
  private drawn: EmailState;
  private built = '';
  private picture?: ClayPicture;

  constructor(public spec: LayerSpec, private state: EmailState) {
    this.canvas.width = CANVAS_W;
    this.canvas.height = CANVAS_H;
    const ctx = this.canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D is unavailable');
    this.ctx = ctx;
    this.texture = new CanvasTexture(this.canvas);
    this.texture.colorSpace = SRGBColorSpace;
    this.texture.anisotropy = 8;
    this.w = new Spring(spec.width);
    this.h = new Spring(spec.height);
    this.y = new Spring(spec.y, 95, 15);
    this.rank = new Spring(spec.rank, 95, 15);
    this.color = token(spec.color);
    this.targetColor = this.color.clone();
    this.drawn = state;
    this.block = new ResizableBlock(part(SCULPT[spec.id]));
    this.body = new Mesh(this.block.geometry, clayMaterial(this.color));
    this.body.castShadow = this.body.receiveShadow = true;
    this.face = new Mesh(
      new PlaneGeometry(1, 1),
      new MeshStandardMaterial({ map: this.texture, transparent: true, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 }),
    );
    this.face.receiveShadow = true;
    // Both sit around the middle of the block, so it can turn over without a jump.
    this.body.position.z = -DEPTH / 2;
    this.face.position.z = this.block.top - DEPTH / 2 + 0.002;
    this.group.add(this.body, this.face);
    if (spec.id === 'image') {
      this.picture = new ClayPicture(DEPTH / 2);
      this.group.add(this.picture.group);
    }
    this.rebuild();
  }

  update(spec: LayerSpec, state: EmailState): void {
    const moved = Math.abs(spec.y - this.y.target) > 0.2;
    if (moved) this.lift.velocity += 3.4;
    if (state.maya !== this.state.maya && spec.id !== 'image') this.turning = true;
    this.spec = spec;
    this.state = state;
    this.w.target = spec.width;
    this.h.target = spec.height;
    this.y.target = spec.y;
    this.rank.target = spec.rank;
    this.targetColor = token(spec.color);
  }

  snap(): void {
    [this.w, this.h, this.y, this.rank, this.lift].forEach((s) => s.snap());
    this.turning = false;
    this.turn = 0;
    this.color.copy(this.targetColor);
    this.drawn = this.state;
  }

  private rebuild(): void {
    const w = this.w.value;
    const h = this.h.value;
    const key = `${w.toFixed(3)}:${h.toFixed(3)}:${JSON.stringify(this.drawn)}`;
    if (key === this.built) return;
    this.built = key;
    this.block.resize(w, h);
    this.face.scale.set(w, h, 1);
    this.picture?.fit(w, h);
    const uv = this.face.geometry.attributes.uv;
    const pxW = Math.min(CANVAS_W, w * PX);
    const pxH = Math.min(CANVAS_H, h * PX);
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, i % 2 ? pxW / CANVAS_W : 0, i < 2 ? 1 : 1 - pxH / CANVAS_H);
    }
    uv.needsUpdate = true;
    const ink = this.spec.id === 'button' ? 'white' : `#${token('ink').getHexString()}`;
    drawFace(this.ctx, this.spec.id, this.drawn, pxW, pxH, ink);
    this.texture.needsUpdate = true;
  }

  step(dt: number, time: number, open: number, blank: number, blankColor: Color): void {
    this.w.step(dt);
    this.h.step(dt);
    this.y.step(dt);
    this.rank.step(dt);
    this.lift.step(dt);
    if (this.turning) {
      this.turn += dt * 2.1;
      if (this.turn > 0.5) this.drawn = this.state;
      if (this.turn >= 1) {
        this.turn = 0;
        this.turning = false;
      }
    } else {
      this.drawn = this.state;
    }
    if (!this.turning || this.turn > 0.5) this.color.lerp(this.targetColor, 1 - Math.exp(-dt * 14));
    const t = this.turn;
    const eased = t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t);
    const angle = eased * Math.PI;
    this.group.rotation.x = angle > Math.PI / 2 ? angle - Math.PI : angle;
    const drift = Math.sin(time * 0.9 + this.rank.value * 0.8) * 0.035 * open;
    this.group.position.set(0, this.y.value, BASE_DEPTH - PRESS + DEPTH / 2 + this.rank.value * 0.48 * open + drift + this.lift.value + Math.sin(t * Math.PI) * 0.35);
    this.rebuild();
    this.body.material.color.copy(this.color).lerp(blankColor, blank);
    this.picture?.paint(this.drawn.maya, blank, dt);
    // Hide the print while the block is edge-on, where it would show past the rounded side.
    this.face.material.opacity = (1 - blank) * smooth(0.25, 0.6, Math.abs(Math.cos(angle))) * smooth(0.15, 0.5, Math.cos(this.group.rotation.x + VIEW_TILT));
  }

  dispose(): void {
    this.picture?.dispose();
    this.body.geometry.dispose();
    this.body.material.dispose();
    this.face.geometry.dispose();
    this.face.material.dispose();
    this.texture.dispose();
  }
}

/** The large email: a base sheet with five blocks stacked above it. */
export class HeroEmail {
  group = new Group();
  readonly layers = new Map<LayerId, Layer>();
  private sheet = new ResizableBlock(part('sheet'));
  private base: Mesh<BufferGeometry, MeshPhysicalMaterial>;
  private height: Spring;
  private blankColor = token('cream');
  private sheetColor = token('moss');
  private sheetBlank = token('clay');
  private builtHeight = 0;

  constructor(state: EmailState) {
    const { layers, height } = layoutEmail(state);
    this.height = new Spring(height);
    this.base = new Mesh(this.sheet.geometry, clayMaterial(this.sheetColor));
    this.base.castShadow = this.base.receiveShadow = true;
    this.group.add(this.base);
    for (const spec of layers) {
      const layer = new Layer(spec, state);
      this.layers.set(spec.id, layer);
      this.group.add(layer.group);
    }
  }

  setState(state: EmailState, instant: boolean): void {
    const { layers, height } = layoutEmail(state);
    this.height.target = height;
    if (instant) this.height.snap();
    for (const spec of layers) {
      const layer = this.layers.get(spec.id);
      layer?.update(spec, state);
      if (instant) layer?.snap();
    }
  }

  step(dt: number, time: number, open: number, blank: number): void {
    const h = this.height.step(dt);
    if (Math.abs(h - this.builtHeight) > 0.002) {
      this.builtHeight = h;
      this.sheet.resize(EMAIL_WIDTH + 0.3, h + 0.3);
    }
    this.base.material.color.copy(this.sheetColor).lerp(this.sheetBlank, blank);
    for (const layer of this.layers.values()) layer.step(dt, time, open, blank, this.blankColor);
  }

  /** World position of a block's left edge, for its HTML label. */
  edge(id: LayerId, out: Vector3): Vector3 {
    const layer = this.layers.get(id);
    if (!layer) return out.set(0, 0, 0);
    return layer.group.localToWorld(out.set(lerp(0, -layer.spec.width / 2, 0.97), 0, 0));
  }

  dispose(): void {
    for (const layer of this.layers.values()) layer.dispose();
    this.base.geometry.dispose();
    this.base.material.dispose();
  }
}
