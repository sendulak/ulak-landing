export type Status = 'live' | 'soon';

/** Labels every unfinished feature "Soon" across the whole site. */
export const showStatus = true;

/**
 * The one place that says what customers can use today. After a feature is deployed and tried,
 * change its value to 'live' and every label for it disappears.
 */
export const status = {
  // Built, waiting for deploy.
  personal: 'soon',
  agent: 'soon',
  integrations: 'soon',
  csvImport: 'soon',
  segments: 'soon',
  abTest: 'soon',
  // Not built.
  team: 'soon',
  campaignApi: 'soon',
  enterprise: 'soon',
} satisfies Record<string, Status>;

export type Promised = keyof typeof status;

export const isSoon = (feature: Promised): boolean => showStatus && (status[feature] as Status) === 'soon';

export interface Feature {
  title: string;
  text: string;
  icon: 'mail' | 'chart' | 'shield' | 'contacts' | 'segment' | 'test';
  /** Leave out for features that are live. */
  promise?: Promised;
}

export const features: Feature[] = [
  { title: 'Send from your own domain', text: 'Verify it once. Emails go out as you, not as us.', icon: 'mail' },
  { title: 'Track results', text: 'Opens, clicks and bounces for every campaign.', icon: 'chart' },
  { title: 'Respect opt-outs', text: 'One-click unsubscribe in every campaign. People who leave stay out.', icon: 'shield' },
  { title: 'Import your contacts', text: 'Bring them from Stripe, HubSpot, Salesforce or a CSV.', icon: 'contacts', promise: 'integrations' },
  { title: 'Segment your audience', text: 'Pick people by plan, activity or any field you have.', icon: 'segment', promise: 'segments' },
  { title: 'Test before you commit', text: 'A/B test subjects, copy or design, then send the winner.', icon: 'test', promise: 'abTest' },
];
