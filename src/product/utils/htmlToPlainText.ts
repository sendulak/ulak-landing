export function htmlToPlainText(html: string): string {
	if (!html.trim()) return '';

	let text = html;

	text = text.replace(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi, (_match, _level, content) => {
		const stripped = stripTags(content).trim();
		return `\n${stripped.toUpperCase()}\n${'-'.repeat(stripped.length)}\n`;
	});

	text = text.replace(/<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, (_match, url, content) => {
		const stripped = stripTags(content).trim();
		if (stripped === url) return stripped;
		return `${stripped} (${url})`;
	});

	text = text.replace(/<br\s*\/?>/gi, '\n');
	text = text.replace(/<\/p>/gi, '\n\n');
	text = text.replace(/<\/div>/gi, '\n');
	text = text.replace(/<\/tr>/gi, '\n');
	text = text.replace(/<\/li>/gi, '\n');
	text = text.replace(/<li[^>]*>/gi, '- ');
	text = text.replace(/<hr[^>]*>/gi, '\n---\n');

	text = stripTags(text);

	text = text.replace(/&nbsp;/gi, ' ');
	text = text.replace(/&amp;/gi, '&');
	text = text.replace(/&lt;/gi, '<');
	text = text.replace(/&gt;/gi, '>');
	text = text.replace(/&quot;/gi, '"');
	text = text.replace(/&#39;/gi, "'");

	text = text.replace(/[ \t]+/g, ' ');
	text = text.replace(/\n{3,}/g, '\n\n');

	return text.trim();
}

function stripTags(html: string): string {
	return html.replace(/<[^>]+>/g, '');
}
