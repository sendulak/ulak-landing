export type Stock = 'marigold' | 'sky' | 'apricot' | 'moss' | 'coral' | 'blue' | 'plain';

export interface EmailContent {
  heading: string;
  body: string;
  bullets?: string[];
  cta: string;
  photo: boolean;
}

export interface Recipient extends EmailContent {
  name: string;
  fact: string;
  stock: Stock;
  subject: string;
}

export const recipients: Recipient[] = [
  {
    name: 'Maya', fact: 'Works nights', stock: 'marigold',
    subject: 'Your 2am self will like this',
    heading: 'Hi Maya,',
    body: 'Dark mode is on in your account. Most of your sessions start after midnight, so we figured you should be first to know.',
    cta: 'Turn on dark mode', photo: true,
  },
  {
    name: 'John', fact: 'Power user', stock: 'sky',
    subject: 'Dark mode, plus the shortcut',
    heading: 'You asked. It shipped.',
    body: 'Dark mode is live everywhere, including the editor.',
    bullets: ['Shift + D to switch', 'Follows your system', 'Works in previews'],
    cta: 'Try dark mode', photo: false,
  },
  {
    name: 'Sarah', fact: 'Runs a team of 14', stock: 'apricot',
    subject: 'Dark mode for all 14 of you',
    heading: 'Hi Sarah,',
    body: 'You can now set dark mode for the whole team, or let everyone pick their own.',
    cta: 'Set it for my team', photo: true,
  },
  {
    name: 'Alex', fact: 'Joined yesterday', stock: 'moss',
    subject: 'Welcome. Light or dark?',
    heading: 'Good timing, Alex.',
    body: 'You joined the day dark mode arrived. Pick a look, then write your first campaign.',
    cta: 'Get started', photo: true,
  },
  {
    name: 'Deniz', fact: 'Quiet for 60 days', stock: 'coral',
    subject: 'One thing changed while you were out',
    heading: 'It got darker in here.',
    body: 'We added dark mode. Your drafts are exactly where you left them.',
    cta: 'Pick up where I left off', photo: false,
  },
  {
    name: 'Priya', fact: 'Reads on her phone', stock: 'blue',
    subject: 'Dark mode, now on mobile',
    heading: 'Hi Priya,',
    body: 'Easier on your eyes on the train home. One tap in settings.',
    cta: 'Turn it on', photo: true,
  },
];
