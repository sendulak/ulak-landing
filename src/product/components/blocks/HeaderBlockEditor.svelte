<script lang="ts">
	import type { HeaderBlock } from '$lib/types/blocks.js';

	interface Props {
		block: HeaderBlock;
		onchange: (block: HeaderBlock) => void;
		mode?: 'canvas' | 'panel';
	}

	let { block, onchange, mode = 'canvas' }: Props = $props();

	function updateProp<K extends keyof HeaderBlock['props']>(
		key: K,
		value: HeaderBlock['props'][K]
	) {
		onchange({ ...block, props: { ...block.props, [key]: value } });
	}
</script>

{#if mode === 'canvas'}
	<div
		class="header-canvas"
		style="background-color:{block.props.bgColor || '#f5f5f5'};text-align:center;padding:24px 16px;"
	>
		{#if block.props.logoUrl}
			<img
				src={block.props.logoUrl}
				alt={block.props.companyName}
				style="max-width:{block.props.logoWidth}px;height:auto;margin-bottom:8px;"
			/>
		{/if}
		<div style="font-weight:700;font-size:20px;">{block.props.companyName || 'Company Name'}</div>
		{#if block.props.tagline}
			<div style="font-size:13px;color:var(--color-gray-medium);margin-top:4px;">
				{block.props.tagline}
			</div>
		{/if}
	</div>
{:else}
	<div class="header-panel">
		<label class="field-label">Logo URL</label>
		<input
			type="url"
			class="field-input"
			placeholder="https://..."
			value={block.props.logoUrl}
			oninput={(e) => updateProp('logoUrl', e.currentTarget.value)}
		/>

		<label class="field-label">Logo Width (px)</label>
		<input
			type="number"
			class="field-input"
			min="40"
			max="300"
			value={block.props.logoWidth}
			oninput={(e) => updateProp('logoWidth', parseInt(e.currentTarget.value) || 120)}
		/>

		<label class="field-label">Company Name</label>
		<input
			type="text"
			class="field-input"
			value={block.props.companyName}
			oninput={(e) => updateProp('companyName', e.currentTarget.value)}
		/>

		<label class="field-label">Tagline (optional)</label>
		<input
			type="text"
			class="field-input"
			value={block.props.tagline}
			oninput={(e) => updateProp('tagline', e.currentTarget.value)}
		/>

		<label class="field-label">Background Color</label>
		<div class="color-row">
			<input
				type="color"
				value={block.props.bgColor || '#f5f5f5'}
				oninput={(e) => updateProp('bgColor', e.currentTarget.value)}
			/>
			<input
				type="text"
				class="field-input"
				value={block.props.bgColor}
				oninput={(e) => updateProp('bgColor', e.currentTarget.value)}
			/>
		</div>
	</div>
{/if}

<style>
	.header-canvas {
		border-radius: 4px;
	}

	.header-panel {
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
