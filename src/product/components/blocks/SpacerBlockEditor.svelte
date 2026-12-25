<script lang="ts">
	import type { SpacerBlock } from '$lib/types/blocks.js';

	interface Props {
		block: SpacerBlock;
		onchange: (block: SpacerBlock) => void;
		mode?: 'canvas' | 'panel';
	}

	let { block, onchange, mode = 'canvas' }: Props = $props();
</script>

{#if mode === 'canvas'}
	<div
		class="spacer-canvas"
		style="height:{block.props.height}px;"
		title="{block.props.height}px spacer"
	>
		<span class="spacer-label">{block.props.height}px</span>
	</div>
{:else}
	<div class="spacer-panel">
		<label class="field-label">Height (px)</label>
		<input
			type="number"
			class="field-input"
			min="4"
			max="200"
			value={block.props.height}
			oninput={(e) =>
				onchange({
					...block,
					props: { height: parseInt(e.currentTarget.value) || 16 }
				})}
		/>
		<input
			type="range"
			min="4"
			max="200"
			value={block.props.height}
			oninput={(e) =>
				onchange({
					...block,
					props: { height: parseInt(e.currentTarget.value) || 16 }
				})}
		/>
	</div>
{/if}

<style>
	.spacer-canvas {
		display: flex;
		align-items: center;
		justify-content: center;
		background: repeating-linear-gradient(
			45deg,
			transparent,
			transparent 4px,
			var(--color-gray-light) 4px,
			var(--color-gray-light) 8px
		);
		border: 1px dashed var(--color-border);
		border-radius: 2px;
	}

	.spacer-label {
		font-size: 11px;
		color: var(--color-gray-medium);
		background: var(--color-white);
		padding: 2px 6px;
		border-radius: 4px;
	}

	.spacer-panel {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.field-label {
		font-size: 12px;
		font-weight: 600;
		text-transform: uppercase;
		color: var(--color-gray-medium);
	}

	.field-input {
		width: 100%;
		padding: 6px 8px;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-small);
		font-family: var(--font-family);
		font-size: 13px;
	}

	.field-input:focus {
		outline: none;
		border-color: var(--color-black);
	}
</style>
