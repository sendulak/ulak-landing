import { DirectionalLight, HemisphereLight, PCFShadowMap, PMREMGenerator, PerspectiveCamera, Scene, SRGBColorSpace, WebGLRenderer } from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const reducedMotion = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Shared renderer, light and frame loop. Stops by itself when hidden or off screen. */
export function createStage(canvas: HTMLCanvasElement, frame: (dt: number, time: number) => void, resize: (w: number, h: number) => void) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.32;
  pmrem.dispose();
  const camera = new PerspectiveCamera(24, 1, 0.5, 400);
  const key = new DirectionalLight(0xffffff, 1.4);
  key.position.set(-3.5, 9, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 9;
  key.shadow.intensity = 0.42;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 26 });
  // Light from below keeps the undersides warm and soft instead of black.
  scene.add(key, new HemisphereLight(0xffffff, 0xf0dcff, 0.4));

  let raf = 0;
  let onScreen = true;
  let last = 0;
  let time = 0;
  let quality = 1;
  let slow = 0;
  const ratio = (): number => Math.min(devicePixelRatio, canvas.clientWidth < 768 ? 1.5 : 2) * quality;
  const tick = (now: number): void => {
    const gap = now - last;
    const dt = Math.min(0.033, gap / 1000 || 0.016);
    // A device that keeps missing frames gets fewer pixels instead of a jerky scene.
    slow = gap > 22 && gap < 200 ? slow + 1 : Math.max(0, slow - 2);
    if (slow > 45 && quality > 0.6) {
      quality -= 0.2;
      slow = 0;
      renderer.setPixelRatio(ratio());
    }
    last = now;
    time += dt;
    frame(dt, time);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(tick);
  };
  const sync = (): void => {
    cancelAnimationFrame(raf);
    raf = 0;
    if (onScreen && !document.hidden && !reducedMotion()) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  };
  const still = (): void => {
    for (let i = 0; i < 90; i++) frame(0.033, 0);
    renderer.render(scene, camera);
  };
  const measure = (): void => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(ratio());
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    resize(w, h);
    if (!raf) still();
  };
  /** Compiles and uploads everything up front, so nothing stalls the first scroll. */
  const warm = async (): Promise<void> => {
    await renderer.compileAsync(scene, camera);
    renderer.render(scene, camera);
  };
  const sizes = new ResizeObserver(measure);
  const visibility = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    sync();
  });
  sizes.observe(canvas);
  visibility.observe(canvas);
  document.addEventListener('visibilitychange', sync);
  canvas.addEventListener('webglcontextlost', (event) => event.preventDefault());
  return { renderer, scene, camera, key, still, measure, warm, start: sync };
}
