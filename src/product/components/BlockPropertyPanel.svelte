<script lang="ts">
	import type { Block } from '$lib/types/blocks.js';
	import TextBlockEditor from './blocks/TextBlockEditor.svelte';
	import ImageBlockEditor from './blocks/ImageBlockEditor.svelte';
	import ButtonBlockEditor from './blocks/ButtonBlockEditor.svelte';
	import DividerBlockEditor from './blocks/DividerBlockEditor.svelte';
	import SpacerBlockEditor from './blocks/SpacerBlockEditor.svelte';
	import ColumnsBlockEditor from './blocks/ColumnsBlockEditor.svelte';
	import HeaderBlockEditor from './blocks/HeaderBlockEditor.svelte';
	import FooterBlockEditor from './blocks/FooterBlockEditor.svelte';
	import RawHtmlBlockEditor from './blocks/RawHtmlBlockEditor.svelte';

	interface Props {
		block: Block | null;
		onchange: (block: Block) => void;
		onduplicate: () => void;
		ondelete: () => void;
		onmoveup: () => void;
		onmovedown: () => void;
		canMoveUp: boolean;
		canMoveDown: boolean;
	}

	let {
		block,
		onchange,
		onduplicate,
		ondelete,
		onmoveup,
		onmovedown,
		canMoveUp,
		canMoveDown
	}: Props = $props();

	let confirmDelete = $state(false);

	const blockTypeLabels: Record<string, string> = {
		text: 'Text',
		image: 'Image',
		button: 'Button',
		divider: 'Divider',
		spacer: 'Spacer',
		columns: 'Columns',
		header: 'Header',
		footer: 'Footer',
		rawHtml: 'Raw HTML'
	};
</script>

{#if block}
	<div class="property-panel">
		<div class="panel-header">
			<h3 class="panel-title">{blockTypeLabels[block.type] ?? block.type}</h3>
			<button
				type="button"
				class="close-btn"
				onclick={() => onchange(block)}
				title="Close"
			>
				x
			</button>
		</div>

		<div class="panel-body">
			{#if block.type === 'text'}
				<TextBlockEditor {block} {onchange} mode="panel" />
			{:else if block.type === 'image'}
				<ImageBlockEditor {block} {onchange} mode="panel" />
			{:else if block.type === 'button'}
				<ButtonBlockEditor {block} {onchange} mode="panel" />
			{:else if block.type === 'divider'}
				<DividerBlockEditor {block} {onchange} mode="panel" />
			{:else if block.type === 'spacer'}
				<SpacerBlockEditor {block} {onchange} mode="panel" />
			{:else if block.type === 'columns'}
				<ColumnsBlockEditor {block} {onchange} mode="panel" />
			{:else if block.type === 'header'}
				<HeaderBlockEditor {block} {onchange} mode="panel" />
			{:else if block.type === 'footer'}
				<FooterBlockEditor {block} {onchange} mode="panel" />
			{:else if block.type === 'rawHtml'}
				<RawHtmlBlockEditor {block} {onchange} mode="panel" />
			{/if}
		</div>

		<div class="panel-actions">
			<div class="move-actions">
				<button type="button" class="action-btn" onclick={onmoveup} disabled={!canMoveUp}>
					Move up
				</button>
				<button type="button" class="action-btn" onclick={onmovedown} disabled={!canMoveDown}>
					Move down
				</button>
			</div>
			<button type="button" class="action-btn" onclick={onduplicate}> Duplicate </button>
			{#if confirmDelete}
				<button type="button" class="action-btn delete-confirm" onclick={ondelete}>
					Confirm delete
				</button>
			{:else}
				<button
					type="button"
					class="action-btn delete"
					onclick={() => (confirmDelete = true)}
				>
					Delete
				</button>
			{/if}
		</div>
	</div>
{/if}

<style>
	.property-panel {
		width: 280px;
		background: var(--color-white);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-section);
		display: flex;
		flex-direction: column;
		max-height: 100%;
		overflow-y: auto;
	}

	.panel-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 12px 16px;
		border-bottom: 1px solid var(--color-border);
	}

	.panel-title {
		font-size: 14px;
		font-weight: 600;
		margin: 0;
	}

	.close-btn {
		padding: 4px 8px;
		border: none;
		background: none;
		font-size: 14px;
		color: var(--color-gray-medium);
		cursor: pointer;
	}

	.panel-body {
		padding: 16px;
		flex: 1;
		overflow-y: auto;
	}

	.panel-actions {
		padding: 12px 16px;
		border-top: 1px solid var(--color-border);
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.move-actions {
		display: flex;
		gap: 6px;
	}

	.action-btn {
		flex: 1;
		padding: 6px 10px;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-small);
		background: var(--color-white);
		font-size: 12px;
		font-weight: 600;
		cursor: pointer;
		transition: all var(--transition-fast) ease;
	}

	.action-btn:hover {
		background: var(--color-gray-light);
	}

	.action-btn:disabled {
		opacity: 0.4;
		cursor: default;
	}

	.action-btn.delete:hover {
		color: #991b1b;
		border-color: #991b1b;
	}

	.action-btn.delete-confirm {
		background: #991b1b;
		color: var(--color-white);
		border-color: #991b1b;
	}
</style>
