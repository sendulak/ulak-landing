export interface EmailMetrics {
	sent: number;
	delivered: number;
	bounced: number;
	opens: number;
	uniqueOpens: number;
	clicks: number;
	uniqueClicks: number;
	unsubscribed: number;
	failed: number;
}

export type EmailEventType =
	| 'open'
	| 'click'
	| 'bounce'
	| 'unsubscribe'
	| 'delivered'
	| 'failed';

export interface EmailEvent {
	id: string;
	type: EmailEventType;
	timestamp: Date;
	recipient: string;
	metadata: Record<string, string>;
}

export function createEmptyMetrics(): EmailMetrics {
	return {
		sent: 0,
		delivered: 0,
		bounced: 0,
		opens: 0,
		uniqueOpens: 0,
		clicks: 0,
		uniqueClicks: 0,
		unsubscribed: 0,
		failed: 0
	};
}
