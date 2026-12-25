import type {
	Block,
	GlobalStyles,
	TextBlock,
	ImageBlock,
	ButtonBlock,
	DividerBlock,
	SpacerBlock,
	ColumnsBlock,
	HeaderBlock,
	FooterBlock,
	RawHtmlBlock
} from '$lib/types/blocks.js';
import { createDefaultGlobalStyles } from '$lib/types/blocks.js';

function renderTextBlock(block: TextBlock, styles: GlobalStyles): string {
	return `<tr><td style="padding:8px 0;font-family:${styles.fontFamily};font-size:${block.props.fontSize}px;color:${block.props.color};line-height:${block.props.lineHeight};text-align:${block.props.alignment};">${block.props.content}</td></tr>`;
}

function renderImageBlock(block: ImageBlock, styles: GlobalStyles): string {
	const widthAttr = block.props.width === 'auto' ? `style="max-width:100%;height:auto;"` : `width="${block.props.width}" style="max-width:100%;height:auto;"`;
	const img = `<img src="${block.props.src}" alt="${block.props.alt}" ${widthAttr} />`;
	const content = block.props.linkUrl ? `<a href="${block.props.linkUrl}" target="_blank">${img}</a>` : img;

	return `<tr><td style="padding:8px 0;text-align:${block.props.alignment};font-family:${styles.fontFamily};">${content}</td></tr>`;
}

function renderButtonBlock(block: ButtonBlock, styles: GlobalStyles): string {
	const { text, url, bgColor, textColor, borderRadius, alignment, paddingX, paddingY } = block.props;

	const buttonHtml = `<table border="0" cellpadding="0" cellspacing="0" role="presentation" style="margin:0${alignment === 'center' ? ' auto' : alignment === 'right' ? ' 0 0 auto' : ''};"><tr><td style="background-color:${bgColor};border-radius:${borderRadius}px;padding:${paddingY}px ${paddingX}px;"><a href="${url}" target="_blank" style="color:${textColor};font-family:${styles.fontFamily};font-size:${styles.fontSize}px;font-weight:bold;text-decoration:none;display:inline-block;">${text}</a></td></tr></table>`;

	return `<tr><td style="padding:12px 0;text-align:${alignment};"><!--[if mso]><v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="${url}" style="height:${paddingY * 2 + styles.fontSize + 4}px;v-text-anchor:middle;width:auto;" arcsize="${Math.round((borderRadius / (paddingY * 2 + styles.fontSize + 4)) * 100)}%" fillcolor="${bgColor}"><w:anchorlock/><center style="color:${textColor};font-family:${styles.fontFamily};font-size:${styles.fontSize}px;font-weight:bold;">${text}</center></v:roundrect><![endif]--><!--[if !mso]><!-->${buttonHtml}<!--<![endif]--></td></tr>`;
}

function renderDividerBlock(block: DividerBlock): string {
	return `<tr><td style="padding:${block.props.marginY}px 0;"><table border="0" cellpadding="0" cellspacing="0" width="${block.props.widthPercent}%" style="margin:0 auto;"><tr><td style="border-top:${block.props.thickness}px solid ${block.props.color};font-size:0;line-height:0;">&nbsp;</td></tr></table></td></tr>`;
}

function renderSpacerBlock(block: SpacerBlock): string {
	return `<tr><td style="height:${block.props.height}px;font-size:0;line-height:0;">&nbsp;</td></tr>`;
}

function renderColumnsBlock(block: ColumnsBlock, styles: GlobalStyles): string {
	const cols = block.props.columns
		.map((col) => {
			const innerHtml = col.blocks.map((b) => renderBlock(b, styles)).join('');
			return `<td style="width:${col.width};vertical-align:top;padding:0 8px;"><table border="0" cellpadding="0" cellspacing="0" width="100%">${innerHtml}</table></td>`;
		})
		.join('');

	return `<tr><td style="padding:8px 0;"><!--[if mso]><table border="0" cellpadding="0" cellspacing="0" width="100%"><tr>${cols}</tr></table><![endif]--><!--[if !mso]><!--><table border="0" cellpadding="0" cellspacing="0" width="100%" style="table-layout:fixed;"><tr>${cols}</tr></table><!--<![endif]--></td></tr>`;
}

function renderHeaderBlock(block: HeaderBlock, styles: GlobalStyles): string {
	const logo = block.props.logoUrl
		? `<img src="${block.props.logoUrl}" alt="${block.props.companyName}" width="${block.props.logoWidth}" style="max-width:100%;height:auto;display:block;margin:0 auto 8px;" />`
		: '';

	const tagline = block.props.tagline
		? `<p style="margin:4px 0 0;font-family:${styles.fontFamily};font-size:${styles.fontSize - 2}px;color:${styles.textColor};opacity:0.7;">${block.props.tagline}</p>`
		: '';

	return `<tr><td style="background-color:${block.props.bgColor};padding:24px 16px;text-align:center;font-family:${styles.fontFamily};">${logo}<h1 style="margin:0;font-size:20px;font-weight:700;color:${styles.textColor};">${block.props.companyName}</h1>${tagline}</td></tr>`;
}

function renderFooterBlock(block: FooterBlock, styles: GlobalStyles): string {
	const socialHtml = block.props.socialLinks.length
		? `<p style="margin:0 0 8px;font-family:${styles.fontFamily};font-size:12px;">${block.props.socialLinks.map((l) => `<a href="${l.url}" target="_blank" style="color:${styles.linkColor};text-decoration:none;margin:0 6px;">${l.platform}</a>`).join(' | ')}</p>`
		: '';

	return `<tr><td style="padding:24px 16px;text-align:center;font-family:${styles.fontFamily};font-size:12px;color:#9CA3AF;"><p style="margin:0 0 8px;">${block.props.companyAddress}</p>${socialHtml}<p style="margin:0 0 8px;">${block.props.copyrightText}</p><p style="margin:0;"><a href="{{unsubscribe_url}}" style="color:${styles.linkColor};text-decoration:underline;">${block.props.unsubscribeText || 'Unsubscribe'}</a></p></td></tr>`;
}

function renderRawHtmlBlock(block: RawHtmlBlock): string {
	return `<tr><td>${block.props.html}</td></tr>`;
}

function renderBlock(block: Block, styles: GlobalStyles): string {
	switch (block.type) {
		case 'text':
			return renderTextBlock(block, styles);
		case 'image':
			return renderImageBlock(block, styles);
		case 'button':
			return renderButtonBlock(block, styles);
		case 'divider':
			return renderDividerBlock(block);
		case 'spacer':
			return renderSpacerBlock(block);
		case 'columns':
			return renderColumnsBlock(block, styles);
		case 'header':
			return renderHeaderBlock(block, styles);
		case 'footer':
			return renderFooterBlock(block, styles);
		case 'rawHtml':
			return renderRawHtmlBlock(block);
	}
}

export function blocksToHtml(blocks: Block[], globalStyles?: GlobalStyles): string {
	const styles = globalStyles ?? createDefaultGlobalStyles();
	const bodyRows = blocks.map((b) => renderBlock(b, styles)).join('');

	return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta http-equiv="X-UA-Compatible" content="IE=edge" />
<meta name="color-scheme" content="light dark" />
<meta name="supported-color-schemes" content="light dark" />
<!--[if gte mso 9]><xml><o:OfficeDocumentSettings><o:AllowPNG/><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml><![endif]-->
<style>
@media (prefers-color-scheme: dark) {
  body, .email-bg { background-color: #1a1a1a !important; }
  .email-content { background-color: #2d2d2d !important; }
  .email-content td { color: #e5e5e5 !important; }
  .email-content a { color: #93c5fd !important; }
}
@media only screen and (max-width: 600px) {
  .email-content { width: 100% !important; }
  .email-columns td { display: block !important; width: 100% !important; padding: 8px 0 !important; }
}
</style>
</head>
<body style="margin:0;padding:0;background-color:${styles.bgColor};font-family:${styles.fontFamily};font-size:${styles.fontSize}px;color:${styles.textColor};">
<table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" class="email-bg" style="background-color:${styles.bgColor};">
<tr>
<td align="center" style="padding:24px 16px;">
<table role="presentation" border="0" cellpadding="0" cellspacing="0" width="${styles.contentWidth}" class="email-content" style="max-width:${styles.contentWidth}px;width:100%;background-color:${styles.contentBgColor};">
${bodyRows}
</table>
</td>
</tr>
</table>
</body>
</html>`;
}
