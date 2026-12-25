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
		blocks: Block[];
		selectedBlockId: string | null;
		onchange: (blocks: Block[]) => void;
		onselect: (blockId: string | null) => void;
		ondrop?: (blockType: string, index: number) => void;
	}

	let { blocks, selectedBlockId, onchange, onselect, ondrop }: Props = $props();

	let dragOverIndex: number | null = $state(null);
	let dragSourceIndex: number | null = $state(null);

	function handleBlockChange(index: number, updated: Block) {
		const newBlocks = [...blocks];
		newBlocks[index] = updated;
		onchange(newBlocks);
	}

	function handleDragStart(e: DragEvent, index: number) {
		dragSourceIndex = index;
		e.dataTransfer?.setData('text/plain', String(index));
		if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
	}

	function handleDragOver(e: DragEvent, index: number) {
		e.preventDefault();
		if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
		dragOverIndex = index;
	}

	function handleDragLeave() {
		dragOverIndex = null;
	}

	function handleDrop(e: DragEvent, targetIndex: number) {
		e.preventDefault();
		dragOverIndex = null;

		const paletteType = e.dataTransfer?.getData('block-type');
		if (paletteType) {
			ondrop?.(paletteType, targetIndex);
			return;
		}

		if (dragSourceIndex !== null && dragSourceIndex !== targetIndex) {
			const newBlocks = [...blocks];
			const [moved] = newBlocks.splice(dragSourceIndex, 1);
			newBlocks.splice(targetIndex > dragSourceIndex ? targetIndex - 1 : targetIndex, 0, moved);
			onchange(newBlocks);
		}
		dragSourceIndex = null;
	}

	function handleCanvasClick(e: MouseEvent) {
		if (e.target === e.currentTarget) {
			onselect(null);
		}
	}
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="block-canvas" onclick={handleCanvasClick}>
	{#if blocks.length === 0}
		<div
			class="empty-canvas"
			ondragover={(e) => {
				e.preventDefault();
				dragOverIndex = 0;
			}}
			ondrop={(e) => handleDrop(e, 0)}
			ondragleave={handleDragLeave}
			class:drag-over={dragOverIndex === 0}
		>
			<p>Drag blocks here or use the palette to add content</p>
		</div>
	{:else}
		{#each blocks as block, i (block.id)}
			<div
				class="drop-zone"
				class:active={dragOverIndex === i}
				ondragover={(e) => handleDragOver(e, i)}
				ondrop={(e) => handleDrop(e, i)}
				ondragleave={handleDragLeave}
			></div>

			<!-- svelte-ignore a11y_no_static_element_interactions -->
			<div
				class="block-wrapper"
				class:selected={selectedBlockId === block.id}
				onclick={(e) => {
					e.stopPropagation();
					onselect(block.id);
				}}
				draggable="true"
				ondragstart={(e) => handleDragStart(e, i)}
			>
				<div class="drag-handle" title="Drag to reorder">&#x2630;</div>
				{#if block.type === 'text'}
					<TextBlockEditor {block} onchange={(b) => handleBlockChange(i, b)} mode="canvas" />
				{:else if block.type === 'image'}
					<ImageBlockEditor {block} onchange={(b) => handleBlockChange(i, b)} mode="canvas" />
				{:else if block.type === 'button'}
					<ButtonBlockEditor {block} onchange={(b) => handleBlockChange(i, b)} mode="canvas" />
				{:else if block.type === 'divider'}
					<DividerBlockEditor {block} onchange={(b) => handleBlockChange(i, b)} mode="canvas" />
				{:else if block.type === 'spacer'}
					<SpacerBlockEditor {block} onchange={(b) => handleBlockChange(i, b)} mode="canvas" />
				{:else if block.type === 'columns'}
					<ColumnsBlockEditor {block} onchange={(b) => handleBlockChange(i, b)} mode="canvas" />
				{:else if block.type === 'header'}
					<HeaderBlockEditor {block} onchange={(b) => handleBlockChange(i, b)} mode="canvas" />
				{:else if block.type === 'footer'}
					<FooterBlockEditor {block} onchange={(b) => handleBlockChange(i, b)} mode="canvas" />
				{:else if block.type === 'rawHtml'}
					<RawHtmlBlockEditor {block} onchange={(b) => handleBlockChange(i, b)} mode="canvas" />
				{/if}
			</div>
		{/each}

		<div
			class="drop-zone drop-zone-end"
			class:active={dragOverIndex === blocks.length}
			ondragover={(e) => handleDragOver(e, blocks.length)}
			ondrop={(e) => handleDrop(e, blocks.length)}
			ondragleave={handleDragLeave}
		></div>
	{/if}
</div>

<style>
	.block-canvas {
		max-width: 600px;
		min-height: 300px;
		margin: 0 auto;
		background: var(--color-white);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-section);
		padding: 16px;
	}

	.empty-canvas {
		display: flex;
		align-items: center;
		justify-content: center;
		min-height: 200px;
		border: 2px dashed var(--color-border);
		border-radius: var(--radius-card);
		color: var(--color-gray-medium);
		font-size: 14px;
		transition: border-color var(--transition-fast) ease;
	}

	.empty-canvas.drag-over {
		border-color: var(--color-black);
		background: var(--color-gray-light);
	}

	.block-wrapper {
		position: relative;
		border: 2px solid transparent;
		border-radius: 4px;
		transition: border-color var(--transition-fast) ease;
		cursor: pointer;
	}

	.block-wrapper:hover {
		border-color: var(--color-gray-medium);
	}

	.block-wrapper.selected {
		border-color: var(--color-black);
		outline: 2px solid var(--color-black);
		outline-offset: 2px;
	}

	.drag-handle {
		position: absolute;
		top: 4px;
		left: -24px;
		width: 20px;
		height: 20px;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 12px;
		color: var(--color-gray-medium);
		cursor: grab;
		opacity: 0;
		transition: opacity var(--transition-fast) ease;
	}

	.block-wrapper:hover .drag-handle {
		opacity: 1;
	}

	.drop-zone {
		height: 4px;
		margin: 2px 0;
		border-radius: 2px;
		transition: all var(--transition-fast) ease;
	}

	.drop-zone.active {
		height: 4px;
		background: var(--color-black);
	}

	.drop-zone-end {
		min-height: 20px;
	}
</style>
