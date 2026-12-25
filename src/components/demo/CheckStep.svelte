<script lang="ts">
	import EmailPreview from '../../product/components/EmailPreview.svelte';
	import EmailWarnings from '../../product/components/EmailWarnings.svelte';
	import { blocksToHtml } from '../../product/utils/blocksToHtml';
	import { htmlToPlainText } from '../../product/utils/htmlToPlainText';
	import { emailBlocks, emailStyles } from '../../data/demo';

	const html = blocksToHtml(emailBlocks, emailStyles).replaceAll('{{unsubscribe_url}}', '#');
</script>

<div class="check-layout"><EmailPreview {html} plainText={htmlToPlainText(html)} /><EmailWarnings {html} /></div>
