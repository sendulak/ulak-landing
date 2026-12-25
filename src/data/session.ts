import type { Stock } from './recipients';

/** The email the agent and the visitor both edit. */
export interface Draft {
  loaded: boolean;
  stock: Stock;
  photoFirst: boolean;
  heading: string;
  paragraphs: string[];
  cta: string;
}

export interface Instruction {
  ask: string;
  done: string;
  apply: (draft: Draft) => Draft;
}

export const emptyDraft: Draft = {
  loaded: false, stock: 'plain', photoFirst: false, heading: 'Untitled email', paragraphs: ['Nothing here yet.'], cta: 'Button',
};

export const instructions: Instruction[] = [
  {
    ask: 'Start from our last launch campaign',
    done: 'Created a draft from it',
    apply: (d) => ({
      ...d, loaded: true, heading: 'Dark mode is here.', cta: 'Turn on dark mode',
      paragraphs: ['It is live in your account today. One click in settings and the whole app follows.', 'We spent months on contrast, so long sessions feel calmer from the first minute.'],
    }),
  },
  { ask: 'Use our brand colors', done: 'Applied brand colors', apply: (d) => ({ ...d, stock: 'blue' }) },
  { ask: 'Move the screenshot above the text', done: 'Moved image to top', apply: (d) => ({ ...d, photoFirst: true }) },
  { ask: 'Cut the second paragraph', done: 'Removed 1 text block', apply: (d) => ({ ...d, paragraphs: d.paragraphs.slice(0, 1) }) },
];

export function draftAt(steps: number): Draft {
  return instructions.slice(0, steps).reduce((draft, step) => step.apply(draft), emptyDraft);
}
