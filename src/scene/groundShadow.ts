import { CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';

/** A soft pool of shadow under a floating object. */
export function groundShadow(width: number, depth: number, y: number, lean = 0.35): Mesh<PlaneGeometry, MeshBasicMaterial> {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      gradient.addColorStop(t, `rgb(112 54 22 / ${(1 - t) ** 2.2})`);
    }
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 256);
  }
  const mesh = new Mesh(
    new PlaneGeometry(width, depth),
    new MeshBasicMaterial({ map: new CanvasTexture(canvas), transparent: true, depthWrite: false, opacity: 0.3 }),
  );
  mesh.rotation.x = -Math.PI / 2 + lean;
  mesh.position.y = y;
  mesh.renderOrder = -1;
  return mesh;
}
