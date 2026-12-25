<script lang="ts">
	import type { DividerBlock } from '$lib/types/blocks.js';

	interface Props {
		block: DividerBlock;
		onchange: (block: DividerBlock) => void;
		mode?: 'canvas' | 'panel';
	}

	let { block, onchange, mode = 'canvas' }: Props = $props();

	function updateProp<K extends keyof DividerBlock['props']>(
		key: K,
		value: DividerBlock['props'][K]
	) {
		onchange({ ...block, props: { ...block.props, [key]: value } });
	}
</script>

{#if mode === 'canvas'}
	<div class="divider-canvas" style="padding:{block.props.marginY}px 0;">
		<hr
			style="border:none;border-top:{block.props.thickness}px solid {block.props
				.color};width:{block.props.widthPercent}%;margin:0 auto;"
		/>
	</div>
{:else}
	<div class="divider-panel">
		<label class="field-label">Color</label>
		<div class="color-row">
			<input
				type="color"
				value={block.props.color}
				oninput={(e) => updateProp('color', e.currentTarget.value)}
			/>
			<input
				type="text"
				class="field-input"
				value={block.props.color}
				oninput={(e) => updateProp('color', e.currentTarget.value)}
			/>
		</div>

		<label class="field-label">Thickness (px)</label>
		<input
			type="number"
			class="field-input"
			min="1"
			max="10"
			value={block.props.thickness}
			oninput={(e) => updateProp('thickness', parseInt(e.currentTarget.value) || 1)}
		/>

		<label class="field-label">Width (%)</label>
		<input
			type="range"
			min="10"
			max="100"
			value={block.props.widthPercent}
			oninput={(e) => updateProp('widthPercent', parseInt(e.currentTarget.value) || 100)}
		/>

		<label class="field-label">Vertical Margin (px)</label>
		<input
			type="number"
			class="field-input"
			min="0"
			max="64"
			value={block.props.marginY}
			oninput={(e) => updateProp('marginY', parseInt(e.currentTarget.value) || 0)}
		/>
	</div>
{/if}

<style>
	.divider-canvas {
		width: 100%;
	}

	.divider-panel {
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

	.color-row {
		display: flex;
		gap: 8px;
		align-items: center;
	}

	.color-row input[type='color'] {
		width: 32px;
		height: 32px;
		padding: 2px;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-small);
		cursor: pointer;
	}

	.color-row .field-input {
		flex: 1;
	}
</style>
