<script lang="ts">
	import type { ImageBlock } from '$lib/types/blocks.js';

	interface Props {
		block: ImageBlock;
		onchange: (block: ImageBlock) => void;
		mode?: 'canvas' | 'panel';
	}

	let { block, onchange, mode = 'canvas' }: Props = $props();

	function updateProp<K extends keyof ImageBlock['props']>(key: K, value: ImageBlock['props'][K]) {
		onchange({ ...block, props: { ...block.props, [key]: value } });
	}
</script>

{#if mode === 'canvas'}
	<div class="image-canvas" style="text-align:{block.props.alignment};">
		{#if block.props.src}
			<img
				src={block.props.src}
				alt={block.props.alt}
				class="canvas-img"
				style={block.props.width === 'auto'
					? 'max-width:100%;'
					: `width:${block.props.width}px;max-width:100%;`}
			/>
		{:else}
			<div class="image-placeholder">
				<span>Image URL not set</span>
			</div>
		{/if}
	</div>
{:else}
	<div class="image-panel">
		<label class="field-label">Image URL</label>
		<input
			type="url"
			class="field-input"
			placeholder="https://..."
			value={block.props.src}
			oninput={(e) => updateProp('src', e.currentTarget.value)}
		/>

		<label class="field-label">Alt Text</label>
		<input
			type="text"
			class="field-input"
			placeholder="Describe the image"
			value={block.props.alt}
			oninput={(e) => updateProp('alt', e.currentTarget.value)}
		/>

		<label class="field-label">Width</label>
		<select
			class="field-select"
			value={block.props.width === 'auto' ? 'auto' : 'fixed'}
			onchange={(e) => {
				if (e.currentTarget.value === 'auto') updateProp('width', 'auto');
				else updateProp('width', 300);
			}}
		>
			<option value="auto">Auto (full width)</option>
			<option value="fixed">Fixed width</option>
		</select>

		{#if block.props.width !== 'auto'}
			<input
				type="number"
				class="field-input"
				min="50"
				max="600"
				value={block.props.width}
				oninput={(e) => updateProp('width', parseInt(e.currentTarget.value) || 300)}
			/>
		{/if}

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

		<label class="field-label">Link URL (optional)</label>
		<input
			type="url"
			class="field-input"
			placeholder="https://..."
			value={block.props.linkUrl}
			oninput={(e) => updateProp('linkUrl', e.currentTarget.value)}
		/>
	</div>
{/if}

<style>
	.image-canvas {
		padding: 8px;
	}

	.canvas-img {
		display: inline-block;
		height: auto;
		border-radius: 4px;
	}

	.image-placeholder {
		display: flex;
		align-items: center;
		justify-content: center;
		height: 120px;
		background: var(--color-gray-light);
		border: 2px dashed var(--color-border);
		border-radius: 8px;
		color: var(--color-gray-medium);
		font-size: 13px;
	}

	.image-panel {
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
</style>
