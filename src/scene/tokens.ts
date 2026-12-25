import { Color, SRGBColorSpace } from 'three';

const probe = document.createElement('canvas');
probe.width = probe.height = 1;
const probeContext = probe.getContext('2d', { willReadFrequently: true });

/** Reads a color token from CSS so the scene and the page never drift apart. */
export function token(name: string): Color {
  const value = getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`).trim();
  if (!probeContext) return new Color(1, 1, 1);
  probeContext.clearRect(0, 0, 1, 1);
  probeContext.fillStyle = value;
  probeContext.fillRect(0, 0, 1, 1);
  const [r, g, b] = probeContext.getImageData(0, 0, 1, 1).data;
  return new Color().setRGB(r / 255, g / 255, b / 255, SRGBColorSpace);
}
