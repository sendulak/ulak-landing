import type { Block } from '$lib/types/blocks.js';
import { createBlockId } from '$lib/types/blocks.js';

interface ParseResult {
	blocks: Block[];
	warnings: string[];
}

function getTextContent(el: Element): string {
	return el.textContent?.trim() ?? '';
}

function getInnerHtml(el: Element): string {
	return el.innerHTML?.trim() ?? '';
}

function isHeadingTag(tag: string): boolean {
	return /^H[1-6]$/.test(tag);
}

function isImageElement(el: Element): el is HTMLImageElement {
	return el.tagName === 'IMG';
}

function looksLikeButton(el: Element): boolean {
	if (el.tagName !== 'A') return false;
	const style = el.getAttribute('style') ?? '';
	return (
		style.includes('background-color') ||
		style.includes('background:') ||
		style.includes('display:inline-block') ||
		style.includes('display: inline-block')
	);
}

function looksLikeDivider(el: Element): boolean {
	if (el.tagName === 'HR') return true;
	const style = el.getAttribute('style') ?? '';
	return style.includes('border-top') && getTextContent(el).replace(/\s/g, '') === '';
}

function extractColor(style: string, prop: string): string {
	const match = style.match(new RegExp(`${prop}\\s*:\\s*([^;]+)`));
	return match?.[1]?.trim() ?? '';
}

function parseFontSize(style: string): number {
	const match = style.match(/font-size\s*:\s*(\d+)/);
	return match ? parseInt(match[1], 10) : 14;
}

function parseAlignment(style: string): 'left' | 'center' | 'right' {
	if (style.includes('text-align:center') || style.includes('text-align: center')) return 'center';
	if (style.includes('text-align:right') || style.includes('text-align: right')) return 'right';
	return 'left';
}

function parseTableRows(tableEl: Element, warnings: string[]): Block[] {
	const blocks: Block[] = [];
	const rows = tableEl.querySelectorAll(':scope > tbody > tr, :scope > tr');

	for (const row of rows) {
		const cells = row.querySelectorAll(':scope > td');

		if (cells.length > 1) {
			const columns = Array.from(cells).map((cell) => ({
				width: `${Math.round(100 / cells.length)}%`,
				blocks: parseElements(Array.from(cell.children), warnings)
			}));
			blocks.push({
				id: createBlockId(),
				type: 'columns',
				props: { columns }
			});
			continue;
		}

		const cell = cells[0];
		if (!cell) continue;

		const cellBlocks = parseElements(Array.from(cell.children), warnings);
		if (cellBlocks.length > 0) {
			blocks.push(...cellBlocks);
		} else if (getTextContent(cell)) {
			blocks.push({
				id: createBlockId(),
				type: 'text',
				props: {
					content: getInnerHtml(cell),
					alignment: parseAlignment(cell.getAttribute('style') ?? ''),
					fontSize: parseFontSize(cell.getAttribute('style') ?? ''),
					color: extractColor(cell.getAttribute('style') ?? '', 'color') || '#374151',
					lineHeight: 1.5
				}
			});
		}
	}

	return blocks;
}

function parseElement(el: Element, warnings: string[]): Block | null {
	const tag = el.tagName;
	const style = el.getAttribute('style') ?? '';

	if (tag === 'TABLE') {
		const innerBlocks = parseTableRows(el, warnings);
		if (innerBlocks.length === 1) return innerBlocks[0];
		if (innerBlocks.length > 1) {
			return {
				id: createBlockId(),
				type: 'rawHtml',
				props: { html: el.outerHTML }
			};
		}
		return null;
	}

	if (isImageElement(el)) {
		const parentLink = el.closest('a');
		return {
			id: createBlockId(),
			type: 'image',
			props: {
				src: el.getAttribute('src') ?? '',
				alt: el.getAttribute('alt') ?? '',
				width: el.hasAttribute('width') ? parseInt(el.getAttribute('width')!, 10) : 'auto',
				alignment: parseAlignment(style),
				linkUrl: parentLink?.getAttribute('href') ?? ''
			}
		};
	}

	if (looksLikeButton(el)) {
		return {
			id: createBlockId(),
			type: 'button',
			props: {
				text: getTextContent(el),
				url: el.getAttribute('href') ?? '#',
				bgColor: extractColor(style, 'background-color') || extractColor(style, 'background') || '#000000',
				textColor: extractColor(style, 'color') || '#ffffff',
				borderRadius: parseInt(extractColor(style, 'border-radius')) || 4,
				alignment: 'center',
				paddingX: 24,
				paddingY: 12
			}
		};
	}

	if (looksLikeDivider(el)) {
		return {
			id: createBlockId(),
			type: 'divider',
			props: {
				color: extractColor(style, 'border-top-color') || extractColor(style, 'border-color') || '#e5e7eb',
				thickness: 1,
				widthPercent: 100,
				marginY: 16
			}
		};
	}

	if (tag === 'HR') {
		return {
			id: createBlockId(),
			type: 'divider',
			props: { color: '#e5e7eb', thickness: 1, widthPercent: 100, marginY: 16 }
		};
	}

	if (isHeadingTag(tag) || tag === 'P' || tag === 'DIV' || tag === 'SPAN') {
		const content = getInnerHtml(el);
		if (!content) return null;

		const fontSize = isHeadingTag(tag)
			? Math.max(24 - (parseInt(tag[1]) - 1) * 2, 14)
			: parseFontSize(style) || 14;

		return {
			id: createBlockId(),
			type: 'text',
			props: {
				content,
				alignment: parseAlignment(style),
				fontSize,
				color: extractColor(style, 'color') || '#374151',
				lineHeight: 1.5
			}
		};
	}

	if (tag === 'A' && !looksLikeButton(el)) {
		return {
			id: createBlockId(),
			type: 'text',
			props: {
				content: el.outerHTML,
				alignment: 'left',
				fontSize: 14,
				color: '#374151',
				lineHeight: 1.5
			}
		};
	}

	if (tag === 'BR') return null;

	warnings.push(`Element <${tag.toLowerCase()}> converted to raw HTML block`);
	return {
		id: createBlockId(),
		type: 'rawHtml',
		props: { html: el.outerHTML }
	};
}

function parseElements(elements: Element[], warnings: string[]): Block[] {
	const blocks: Block[] = [];
	for (const el of elements) {
		const block = parseElement(el, warnings);
		if (block) blocks.push(block);
	}
	return blocks;
}

export function htmlToBlocks(html: string): ParseResult {
	if (!html.trim()) {
		return { blocks: [], warnings: [] };
	}

	const warnings: string[] = [];

	const parser = new DOMParser();
	const doc = parser.parseFromString(html, 'text/html');

	const body = doc.body;
	if (!body) {
		return { blocks: [], warnings: ['Could not parse HTML body'] };
	}

	const contentTable = body.querySelector('table table');
	const parseTarget = contentTable ?? body;

	let blocks: Block[];
	if (parseTarget.tagName === 'TABLE') {
		blocks = parseTableRows(parseTarget, warnings);
	} else {
		blocks = parseElements(Array.from(parseTarget.children), warnings);
	}

	if (blocks.length === 0 && getTextContent(body)) {
		blocks.push({
			id: createBlockId(),
			type: 'rawHtml',
			props: { html: body.innerHTML }
		});
		warnings.push('Could not parse HTML structure, loaded as raw HTML block');
	}

	return { blocks, warnings };
}
