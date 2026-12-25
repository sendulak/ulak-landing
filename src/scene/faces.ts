import type { EmailState, LayerId } from './emailState';

export const PX = 330;
const FONT = '"Instrument Sans Variable", sans-serif';

type Ctx = CanvasRenderingContext2D;

function text(ctx: Ctx, value: string, x: number, y: number, size: number, weight = 700, spacing = '-0.03em'): void {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.letterSpacing = spacing;
  ctx.fillText(value, x, y);
}

/** Draws one block's printed side. Text stays live-size, so blocks can resize without stretching it. */
export function drawFace(ctx: Ctx, id: LayerId, state: EmailState, w: number, h: number, ink: string, shot: HTMLImageElement): void {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.save();
  ctx.fillStyle = ink;
  ctx.textBaseline = 'middle';
  const pad = 64;
  if (id === 'header') {
    text(ctx, 'northwind', pad, h / 2 + 4, 92, 700, '-0.05em');
    ctx.textAlign = 'right';
    ctx.globalAlpha = 0.7;
    text(ctx, state.maya ? 'For Maya' : 'Product news', w - pad, h / 2 + 4, 42, 600, '-0.01em');
  } else if (id === 'image') {
    const inset = 46;
    const boxW = w - inset * 2;
    const boxH = h - inset * 2;
    if (boxH > 0) {
      ctx.beginPath();
      ctx.roundRect(inset, inset, boxW, boxH, 24);
      ctx.clip();
      const scale = Math.max(boxW / shot.naturalWidth, boxH / shot.naturalHeight);
      const drawW = shot.naturalWidth * scale;
      ctx.drawImage(shot, inset + (boxW - drawW) / 2, inset, drawW, shot.naturalHeight * scale);
    }
  } else if (id === 'text') {
    const title = state.maya ? 'Made for your 2am self' : 'Dark mode is here';
    const lines = state.maya
      ? ['Hi Maya. Most of your sessions start after', 'midnight, so you should be first to know.']
      : ['Hi there. We just launched dark mode.', 'Switch it on any time in your settings.'];
    text(ctx, title, pad, state.short ? h / 2 + 2 : 96, 80, 700, '-0.045em');
    if (!state.short) {
      ctx.globalAlpha = 0.72;
      lines.forEach((line, i) => text(ctx, line, pad, 196 + i * 62, 45, 500, '-0.015em'));
    }
  } else if (id === 'button') {
    ctx.textAlign = 'center';
    text(ctx, 'Turn on dark mode', w / 2, h / 2 + 3, state.button ? 86 : 54, 650, '-0.02em');
  } else {
    ctx.globalAlpha = 0.65;
    text(ctx, 'hello@northwind.example', pad, h / 2 + 2, 36, 500, '0');
    ctx.textAlign = 'right';
    text(ctx, 'Unsubscribe', w - pad, h / 2 + 2, 36, 500, '0');
  }
  ctx.restore();
}
