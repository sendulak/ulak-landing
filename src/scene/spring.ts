export class Spring {
  velocity = 0;
  target: number;
  constructor(public value: number, private stiffness = 120, private damping = 17) {
    this.target = value;
  }
  step(dt: number): number {
    this.velocity += ((this.target - this.value) * this.stiffness - this.velocity * this.damping) * dt;
    this.value += this.velocity * dt;
    return this.value;
  }
  snap(): void {
    this.value = this.target;
    this.velocity = 0;
  }
}

export const clamp01 = (n: number): number => Math.min(1, Math.max(0, n));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const smooth = (from: number, to: number, n: number): number => {
  const t = clamp01((n - from) / (to - from));
  return t * t * (3 - 2 * t);
};
