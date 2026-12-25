<script lang="ts">
	import type { ButtonBlock } from '$lib/types/blocks.js';

	interface Props {
		block: ButtonBlock;
		onchange: (block: ButtonBlock) => void;
		mode?: 'canvas' | 'panel';
	}

	let { block, onchange, mode = 'canvas' }: Props = $props();

	function updateProp<K extends keyof ButtonBlock['props']>(
		key: K,
		value: ButtonBlock['props'][K]
	) {
		onchange({ ...block, props: { ...block.props, [key]: value } });
	}
</script>

{#if mode === 'canvas'}
	<div class="button-canvas" style="text-align:{block.props.alignment};">
		<span
			class="canvas-button"
			style="background-color:{block.props.bgColor};color:{block.props
				.textColor};border-radius:{block.props.borderRadius}px;padding:{block.props.paddingY}px {block
				.props.paddingX}px;"
		>
			{block.props.text || 'Button'}
		</span>
	</div>
{:else}
	<div class="button-panel">
		<label class="field-label">Button Text</label>
		<input
			type="text"
			class="field-input"
			value={block.props.text}
			oninput={(e) => updateProp('text', e.currentTarget.value)}
		/>

		<label class="field-label">URL</label>
		<input
			type="url"
			class="field-input"
			placeholder="https://..."
			value={block.props.url}
			oninput={(e) => updateProp('url', e.currentTarget.value)}
		/>

		<label class="field-label">Background Color</label>
		<div class="color-row">
			<input
				type="color"
				value={block.props.bgColor}
				oninput={(e) => updateProp('bgColor', e.currentTarget.value)}
			/>
			<input
				type="text"
				class="field-input"
				value={block.props.bgColor}
				oninput={(e) => updateProp('bgColor', e.currentTarget.value)}
			/>
		</div>

		<label class="field-label">Text Color</label>
		<div class="color-row">
			<input
				type="color"
				value={block.props.textColor}
				oninput={(e) => updateProp('textColor', e.currentTarget.value)}
			/>
			<input
				type="text"
				class="field-input"
				value={block.props.textColor}
				oninput={(e) => updateProp('textColor', e.currentTarget.value)}
			/>
		</div>

		<label class="field-label">Border Radius (px)</label>
		<input
			type="number"
			class="field-input"
			min="0"
			max="50"
			value={block.props.borderRadius}
			oninput={(e) => updateProp('borderRadius', parseInt(e.currentTarget.value) || 0)}
		/>

		<label class="field-label">Alignment</label>
		<select
			class="field-select"
			value={block.props.alignment}
			onchange={(e) =>
				updateProp('alignment', e.currentTarget.value as 'left' | 'center' | 'right')}
		>
			<option value="left">Left</option>
			<option value="center">Center</option>
			<option value="right">Right</option>
		</select>

		<label class="field-label">Padding X / Y (px)</label>
		<div class="padding-row">
			<input
				type="number"
				class="field-input"
				min="4"
				max="48"
				value={block.props.paddingX}
				oninput={(e) => updateProp('paddingX', parseInt(e.currentTarget.value) || 16)}
			/>
			<input
				type="number"
				class="field-input"
				min="4"
				max="24"
				value={block.props.paddingY}
				oninput={(e) => updateProp('paddingY', parseInt(e.currentTarget.value) || 10)}
			/>
		</div>
	</div>
{/if}

<style>
	.button-canvas {
		padding: 12px 8px;
	}

	.canvas-button {
		display: inline-block;
		font-weight: 700;
		font-size: 14px;
		text-decoration: none;
		cursor: default;
	}

	.button-panel {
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

	.field-input,
	.field-select {
		width: 100%;
		padding: 6px 8px;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-small);
		font-family: var(--font-family);
		font-size: 13px;
	}

	.field-input:focus,
	.field-select:focus {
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

	.padding-row {
		display: flex;
		gap: 8px;
	}

	.padding-row .field-input {
		flex: 1;
	}
</style>
