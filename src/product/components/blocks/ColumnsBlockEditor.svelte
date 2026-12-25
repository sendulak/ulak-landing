<script lang="ts">
	import type { ColumnsBlock } from '$lib/types/blocks.js';

	interface Props {
		block: ColumnsBlock;
		onchange: (block: ColumnsBlock) => void;
		mode?: 'canvas' | 'panel';
	}

	let { block, onchange, mode = 'canvas' }: Props = $props();

	const presets = [
		{ label: '1 col', columns: [{ width: '100%', blocks: [] }] },
		{ label: '50/50', columns: [{ width: '50%', blocks: [] }, { width: '50%', blocks: [] }] },
		{ label: '60/40', columns: [{ width: '60%', blocks: [] }, { width: '40%', blocks: [] }] },
		{ label: '40/60', columns: [{ width: '40%', blocks: [] }, { width: '60%', blocks: [] }] },
		{
			label: '33/33/33',
			columns: [
				{ width: '33.33%', blocks: [] },
				{ width: '33.33%', blocks: [] },
				{ width: '33.33%', blocks: [] }
			]
		}
	];

	function applyPreset(preset: (typeof presets)[number]) {
		const newColumns = preset.columns.map((col, i) => ({
			width: col.width,
			blocks: block.props.columns[i]?.blocks ?? []
		}));
		onchange({ ...block, props: { columns: newColumns } });
	}
</script>

{#if mode === 'canvas'}
	<div class="columns-canvas">
		{#each block.props.columns as col, i (i)}
			<div class="column-slot" style="width:{col.width};">
				{#if col.blocks.length === 0}
					<div class="column-empty">Column {i + 1}</div>
				{:else}
					<div class="column-content">{col.blocks.length} block{col.blocks.length > 1 ? 's' : ''}</div>
				{/if}
			</div>
		{/each}
	</div>
{:else}
	<div class="columns-panel">
		<label class="field-label">Layout Preset</label>
		<div class="presets">
			{#each presets as preset (preset.label)}
				<button
					type="button"
					class="preset-btn"
					class:active={block.props.columns.length === preset.columns.length}
					onclick={() => applyPreset(preset)}
				>
					{preset.label}
				</button>
			{/each}
		</div>

		<label class="field-label">Column Widths</label>
		{#each block.props.columns as col, i (i)}
			<div class="width-row">
				<span class="col-label">Col {i + 1}</span>
				<input
					type="text"
					class="field-input"
					value={col.width}
					oninput={(e) => {
						const newCols = [...block.props.columns];
						newCols[i] = { ...newCols[i], width: e.currentTarget.value };
						onchange({ ...block, props: { columns: newCols } });
					}}
				/>
			</div>
		{/each}
	</div>
{/if}

<style>
	.columns-canvas {
		display: flex;
		gap: 4px;
		padding: 8px;
		min-height: 60px;
	}

	.column-slot {
		border: 2px dashed var(--color-border);
		border-radius: 4px;
		padding: 8px;
		display: flex;
		align-items: center;
		justify-content: center;
		min-height: 48px;
	}

	.column-empty {
		font-size: 12px;
		color: var(--color-gray-medium);
	}

	.column-content {
		font-size: 12px;
		color: var(--color-gray-dark);
		font-weight: 600;
	}

	.columns-panel {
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

	.presets {
		display: flex;
		gap: 4px;
		flex-wrap: wrap;
	}

	.preset-btn {
		padding: 6px 12px;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-small);
		background: var(--color-white);
		font-size: 12px;
		font-weight: 600;
		cursor: pointer;
		transition: all var(--transition-fast) ease;
	}

	.preset-btn.active {
		background: var(--color-black);
		color: var(--color-white);
		border-color: var(--color-black);
	}

	.width-row {
		display: flex;
		gap: 8px;
		align-items: center;
	}

	.col-label {
		font-size: 12px;
		color: var(--color-gray-medium);
		min-width: 40px;
	}

	.field-input {
		flex: 1;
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
