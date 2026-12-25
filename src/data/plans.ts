import type { Promised } from './features';

interface Plan {
  name: string;
  price: string;
  points: { text: string; promise?: Promised }[];
  cta: string;
  featured: boolean;
}

/** Homepage summary. Full plans live in src/pages/pricing.astro; keep the two in step. */
export const plans: Plan[] = [
  { name: 'Free', price: '$0', points: [{ text: 'Up to 1,000 people' }, { text: '5,000 emails a month' }, { text: 'Basic analytics' }], cta: 'Start free', featured: false },
  { name: 'Pro', price: '$79', points: [{ text: 'Up to 10,000 people' }, { text: '100,000 emails a month' }, { text: 'Brand voice' }, { text: 'A/B testing', promise: 'abTest' }], cta: 'Start growing', featured: true },
  { name: 'Scale', price: '$299', points: [{ text: 'Up to 50,000 people' }, { text: '500,000 emails a month' }, { text: 'Team access', promise: 'team' }, { text: 'API', promise: 'campaignApi' }], cta: 'Scale up', featured: false },
];
