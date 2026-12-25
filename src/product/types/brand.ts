export interface BrandProfile {
	id?: string;
	companyName: string;
	website: string;
	productDescription: string;
	targetAudience: string;
	toneOfVoice: string;
	wordsToUse: string[];
	wordsToAvoid: string[];
	brandColors: string[];
	logoUrl: string;
	ctaStyle: 'rounded' | 'square' | 'pill';
	emailFooter: string;
	unsubscribeText: string;
	createdAt?: Date;
	updatedAt?: Date;
}

export function createEmptyBrandProfile(): BrandProfile {
	return {
		companyName: '',
		website: '',
		productDescription: '',
		targetAudience: '',
		toneOfVoice: '',
		wordsToUse: [],
		wordsToAvoid: [],
		brandColors: [],
		logoUrl: '',
		ctaStyle: 'rounded',
		emailFooter: '',
		unsubscribeText: ''
	};
}
