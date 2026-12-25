<script lang="ts">
	import TemplateEditor from '../../product/components/TemplateEditor.svelte';
	import { blocksToHtml } from '../../product/utils/blocksToHtml';
	import { emailBlocks, emailStyles } from '../../data/demo';

	const blocks = structuredClone(emailBlocks);
</script>

<TemplateEditor html={blocksToHtml(blocks, emailStyles)} {blocks} globalStyles={emailStyles} subject="Dark mode is here" fromName="Northwind Notes" variables={['name', 'unsubscribe_url']} />
