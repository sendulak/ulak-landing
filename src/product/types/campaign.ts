export type EmailType = 'marketing' | 'transactional' | 'announcement' | 'follow_up';
export type CampaignStatus = 'draft' | 'scheduled' | 'sent';

export interface Campaign {
	id: string;
	name: string;
	subject: string;
	previewText: string;
	body: string;
	plainText: string;
	emailType: EmailType;
	status: CampaignStatus;
	designStyle: string;
	createdAt: Date;
	sentAt?: Date;
}
