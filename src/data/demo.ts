import type { Block } from '../product/types/blocks';
import { createDefaultGlobalStyles } from '../product/types/blocks';
import type { BrandProfile } from '../product/types/brand';
import type { EmailMetrics } from '../product/types/analytics';

export const brief = 'We just launched dark mode. Let our users know. Keep it casual and short.';

export const sampleBrand: Partial<BrandProfile> & { scraped: boolean } = {
  companyName: 'Northwind Notes',
  website: 'https://northwind.example',
  productDescription: 'A shared notebook for small teams.',
  targetAudience: 'Teams of 2 to 50 who write things down',
  toneOfVoice: 'casual',
  wordsToUse: ['notebook', 'together', 'quick'],
  wordsToAvoid: ['synergy', 'revolutionary'],
  brandColors: ['#1d3fbb', '#f2b84b', '#101114'],
  logoUrl: '',
  ctaStyle: 'rounded',
  scraped: true,
};

export const generated = {
  subjectLines: ['Dark mode is here', 'Easier on the eyes, starting today', 'We turned the lights off'],
  previewText: 'Switch it on in settings. Your eyes will notice.',
  body: '<p>Hi {{name}},</p><p>Dark mode is live in your account. It takes one click to switch on, and it follows your system if you want it to.</p>',
  ctaText: 'Turn on dark mode',
};

export const emailStyles = { ...createDefaultGlobalStyles(), linkColor: '#1d3fbb' };

export const emailBlocks: Block[] = [
  { id: 'header', type: 'header', props: { logoUrl: '', logoWidth: 120, companyName: 'Northwind Notes', tagline: '', bgColor: '#ffffff' } },
  { id: 'image', type: 'image', props: { src: '/demo/dark-mode.svg', alt: 'The app in dark mode', width: 'auto', alignment: 'center', linkUrl: '' } },
  { id: 'text', type: 'text', props: { content: '<strong>Dark mode is live.</strong><br>Hi Maya, switch it on in settings. It follows your system if you want it to.', alignment: 'left', fontSize: 16, color: '#374151', lineHeight: 1.5 } },
  { id: 'button', type: 'button', props: { text: 'Turn on dark mode', url: '#', bgColor: '#1d3fbb', textColor: '#ffffff', borderRadius: 6, alignment: 'center', paddingX: 28, paddingY: 12 } },
  { id: 'footer', type: 'footer', props: { companyAddress: 'Sent by Northwind Notes, from hello@northwind.example', copyrightText: '', socialLinks: [], unsubscribeText: 'Unsubscribe' } },
];

const metrics = (sent: number, delivered: number, opens: number, clicks: number): EmailMetrics => ({
  sent, delivered, bounced: sent - delivered, opens, uniqueOpens: opens, clicks, uniqueClicks: clicks, unsubscribed: 21, failed: 0,
});

export const campaigns = [
  { id: 'offline', name: 'Offline mode launch', sentAt: new Date(2026, 10, 3), metrics: metrics(12480, 12310, 6930, 1588) },
  { id: 'autumn', name: 'Autumn update', sentAt: new Date(2026, 9, 12), metrics: metrics(11920, 11740, 4461, 704) },
];

/** Under 1,000, the most people a campaign with personal versions can have. */
export const audiences = [
  { label: 'Existing users', count: 948 },
  { label: 'Trial users', count: 312 },
  { label: 'Quiet for 60 days', count: 186 },
];

/** Sample week, in percent. */
export const week = {
  days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  opens: [44, 47, 48, 50, 52, 54, 56.3],
  clicks: [8.4, 9.1, 9.8, 10.9, 11.6, 12.2, 12.9],
};
