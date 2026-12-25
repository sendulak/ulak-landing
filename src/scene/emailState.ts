export type LayerId = 'header' | 'image' | 'text' | 'button' | 'footer';

export interface EmailState {
  maya: boolean;
  short: boolean;
  photo: boolean;
  button: boolean;
}

export type InstructionId = keyof EmailState;

export interface LayerSpec {
  id: LayerId;
  width: number;
  height: number;
  y: number;
  /** 0 is nearest the base sheet. */
  rank: number;
  color: string;
}

export const EMAIL_WIDTH = 3;
const GAP = 0.12;

export const initialState: EmailState = { maya: false, short: false, photo: false, button: false };

/** Turns the email's settings into block positions, the way the product's block editor would. */
export function layoutEmail(state: EmailState): { layers: LayerSpec[]; height: number } {
  const order: LayerId[] = state.photo
    ? ['image', 'header', 'text', 'button', 'footer']
    : ['header', 'image', 'text', 'button', 'footer'];
  const heights: Record<LayerId, number> = {
    header: 0.62,
    image: state.photo ? 1.85 : 1.35,
    text: state.short ? 0.62 : 1.12,
    button: state.button ? 0.74 : 0.46,
    footer: 0.42,
  };
  const colors: Record<LayerId, string> = {
    header: state.maya ? 'marigold' : 'coral',
    image: state.maya ? 'blue' : 'marigold',
    text: state.maya ? 'marigold-tint' : 'cream',
    button: state.maya ? 'marigold-ink' : 'blue',
    footer: state.maya ? 'marigold' : 'apricot-tint',
  };
  const height = order.reduce((sum, id) => sum + heights[id] + GAP, -GAP);
  let cursor = height / 2;
  const layers = order.map((id, index) => {
    const y = cursor - heights[id] / 2;
    cursor -= heights[id] + GAP;
    const width = id === 'button' ? (state.button ? 2.9 : 1.9) : EMAIL_WIDTH;
    return { id, width, height: heights[id], y, rank: order.length - 1 - index, color: colors[id] };
  });
  return { layers, height };
}
