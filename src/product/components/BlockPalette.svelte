<script lang="ts">
	import type { BlockType } from '$lib/types/blocks.js';

	interface Props {
		onadd: (type: BlockType) => void;
	}

	let { onadd }: Props = $props();

	const blockGroups = [
		{
			label: 'Content',
			blocks: [
				{ type: 'text' as const, label: 'Text', icon: 'T' },
				{ type: 'image' as const, label: 'Image', icon: '▣' },
				{ type: 'button' as const, label: 'Button', icon: '▢' }
			]
		},
		{
			label: 'Layout',
			blocks: [
				{ type: 'columns' as const, label: 'Columns', icon: '▥' },
				{ type: 'divider' as const, label: 'Divider', icon: '—' },
				{ type: 'spacer' as const, label: 'Spacer', icon: '↕' }
			]
		},
		{
			label: 'Structure',
			blocks: [
				{ type: 'header' as const, label: 'Header', icon: '⌅' },
				{ type: 'footer' as const, label: 'Footer', icon: '⌆' }
			]
		},
		{
			label: 'Advanced',
			blocks: [{ type: 'rawHtml' as const, label: 'Raw HTML', icon: '</>' }]
		}
	];

	function handleDragStart(e: DragEvent, type: BlockType) {
		e.dataTransfer?.setData('block-type', type);
		if (e.dataTransfer) e.dataTransfer.effectAllowed = 'copy';
	}
</script>

<div class="block-palette">
	{#each blockGroups as group (group.label)}
		<div class="palette-group">
			<div class="group-label">{group.label}</div>
			<div class="group-blocks">
				{#each group.blocks as block (block.type)}
					<button
						type="button"
						class="palette-block"
						draggable="true"
						ondragstart={(e) => handleDragStart(e, block.type)}
						onclick={() => onadd(block.type)}
						title="Add {block.label}"
					>
						<span class="block-icon">{block.icon}</span>
						<span class="block-label">{block.label}</span>
					</button>
				{/each}
			</div>
		</div>
	{/each}
</div>

<style>
	.block-palette {
		display: flex;
		flex-direction: column;
		gap: 16px;
		padding: 12px;
		background: var(--color-white);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-section);
		min-width: 160px;
	}

	.group-label {
		font-size: 11px;
		font-weight: 600;
		text-transform: uppercase;
		color: var(--color-gray-medium);
		margin-bottom: 6px;
		letter-spacing: 0.5px;
	}

	.group-blocks {
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.palette-block {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 8px 10px;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-small);
		background: var(--color-white);
		font-family: var(--font-family);
		font-size: 13px;
		cursor: grab;
		transition: all var(--transition-fast) ease;
		text-align: left;
	}

	.palette-block:hover {
		background: var(--color-gray-light);
		border-color: var(--color-gray-medium);
	}

	.palette-block:active {
		cursor: grabbing;
		transform: scale(0.98);
	}

	.block-icon {
		width: 20px;
		text-align: center;
		font-size: 14px;
		color: var(--color-gray-dark);
	}

	.block-label {
		color: var(--color-gray-dark);
		font-weight: 500;
	}
</style>
