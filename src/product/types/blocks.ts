export type BlockType =
	| 'text'
	| 'image'
	| 'button'
	| 'divider'
	| 'spacer'
	| 'columns'
	| 'header'
	| 'footer'
	| 'rawHtml';

export interface TextBlock {
	id: string;
	type: 'text';
	props: {
		content: string;
		alignment: 'left' | 'center' | 'right';
		fontSize: number;
		color: string;
		lineHeight: number;
	};
}

export interface ImageBlock {
	id: string;
	type: 'image';
	props: {
		src: string;
		alt: string;
		width: 'auto' | number;
		alignment: 'left' | 'center' | 'right';
		linkUrl: string;
	};
}

export interface ButtonBlock {
	id: string;
	type: 'button';
	props: {
		text: string;
		url: string;
		bgColor: string;
		textColor: string;
		borderRadius: number;
		alignment: 'left' | 'center' | 'right';
		paddingX: number;
		paddingY: number;
	};
}

export interface DividerBlock {
	id: string;
	type: 'divider';
	props: {
		color: string;
		thickness: number;
		widthPercent: number;
		marginY: number;
	};
}

export interface SpacerBlock {
	id: string;
	type: 'spacer';
	props: {
		height: number;
	};
}

export interface ColumnDef {
	width: string;
	blocks: Block[];
}

export interface ColumnsBlock {
	id: string;
	type: 'columns';
	props: {
		columns: ColumnDef[];
	};
}

export interface HeaderBlock {
	id: string;
	type: 'header';
	props: {
		logoUrl: string;
		logoWidth: number;
		companyName: string;
		tagline: string;
		bgColor: string;
	};
}

export interface SocialLink {
	platform: 'twitter' | 'linkedin' | 'instagram' | 'facebook' | 'website';
	url: string;
}

export interface FooterBlock {
	id: string;
	type: 'footer';
	props: {
		companyAddress: string;
		copyrightText: string;
		socialLinks: SocialLink[];
		unsubscribeText: string;
	};
}

export interface RawHtmlBlock {
	id: string;
	type: 'rawHtml';
	props: {
		html: string;
	};
}

export type Block =
	| TextBlock
	| ImageBlock
	| ButtonBlock
	| DividerBlock
	| SpacerBlock
	| ColumnsBlock
	| HeaderBlock
	| FooterBlock
	| RawHtmlBlock;

export interface GlobalStyles {
	bgColor: string;
	contentBgColor: string;
	fontFamily: string;
	fontSize: number;
	textColor: string;
	linkColor: string;
	contentWidth: number;
}

export function createDefaultGlobalStyles(): GlobalStyles {
	return {
		bgColor: '#f5f5f5',
		contentBgColor: '#ffffff',
		fontFamily: 'Arial, Helvetica, sans-serif',
		fontSize: 14,
		textColor: '#374151',
		linkColor: '#000000',
		contentWidth: 600
	};
}

export function createBlockId(): string {
	return crypto.randomUUID();
}
