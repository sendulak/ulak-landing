<script lang="ts">
	import type { TextBlock } from '$lib/types/blocks.js';

	interface Props {
		block: TextBlock;
		onchange: (block: TextBlock) => void;
		mode?: 'canvas' | 'panel';
	}

	let { block, onchange, mode = 'canvas' }: Props = $props();

	function updateProp<K extends keyof TextBlock['props']>(key: K, value: TextBlock['props'][K]) {
		onchange({ ...block, props: { ...block.props, [key]: value } });
	}
</script>

{#if mode === 'canvas'}
	<div
		class="text-canvas"
		style="text-align:{block.props.alignment};font-size:{block.props.fontSize}px;color:{block.props
			.color};line-height:{block.props.lineHeight};"
	>
		{@html block.props.content || '<span style="color:#9ca3af;">Click to edit text...</span>'}
	</div>
{:else}
	<div class="text-panel">
		<label class="field-label">Content</label>
		<textarea
			class="field-textarea"
			rows="6"
			value={block.props.content}
			oninput={(e) => updateProp('content', e.currentTarget.value)}
		></textarea>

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

		<label class="field-label">Font Size (px)</label>
		<input
			type="number"
			class="field-input"
			min="10"
			max="48"
			value={block.props.fontSize}
			oninput={(e) => updateProp('fontSize', parseInt(e.currentTarget.value) || 14)}
		/>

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

		<label class="field-label">Line Height</label>
		<input
			type="number"
			class="field-input"
			min="1"
			max="3"
			step="0.1"
			value={block.props.lineHeight}
			oninput={(e) => updateProp('lineHeight', parseFloat(e.currentTarget.value) || 1.5)}
		/>
	</div>
{/if}

<style>
	.text-canvas {
		padding: 8px;
		min-height: 24px;
		word-break: break-word;
	}

	.text-panel {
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

	.field-textarea {
		width: 100%;
		padding: 8px;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-small);
		font-family: monospace;
		font-size: 13px;
		resize: vertical;
	}

	.field-select,
	.field-input {
		width: 100%;
		padding: 6px 8px;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-small);
		font-family: var(--font-family);
		font-size: 13px;
	}

	.field-select:focus,
	.field-input:focus,
	.field-textarea:focus {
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
