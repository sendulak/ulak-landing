<script lang="ts">
	import type { RawHtmlBlock } from '$lib/types/blocks.js';

	interface Props {
		block: RawHtmlBlock;
		onchange: (block: RawHtmlBlock) => void;
		mode?: 'canvas' | 'panel';
	}

	let { block, onchange, mode = 'canvas' }: Props = $props();
</script>

{#if mode === 'canvas'}
	<div class="raw-canvas">
		<div class="raw-label">Raw HTML</div>
		<pre class="raw-preview">{block.props.html.slice(0, 200)}{block.props.html.length > 200
				? '...'
				: ''}</pre>
	</div>
{:else}
	<div class="raw-panel">
		<label class="field-label">HTML</label>
		<textarea
			class="field-textarea"
			rows="12"
			value={block.props.html}
			oninput={(e) =>
				onchange({ ...block, props: { html: e.currentTarget.value } })}
		></textarea>
	</div>
{/if}

<style>
	.raw-canvas {
		padding: 8px;
		border: 1px dashed var(--color-gray-medium);
		border-radius: 4px;
		background: var(--color-gray-light);
	}

	.raw-label {
		font-size: 11px;
		font-weight: 600;
		text-transform: uppercase;
		color: var(--color-gray-medium);
		margin-bottom: 4px;
	}

	.raw-preview {
		font-family: monospace;
		font-size: 11px;
		color: var(--color-gray-dark);
		white-space: pre-wrap;
		word-break: break-all;
		margin: 0;
		max-height: 80px;
		overflow: hidden;
	}

	.raw-panel {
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
		font-size: 12px;
		resize: vertical;
	}

	.field-textarea:focus {
		outline: none;
		border-color: var(--color-black);
	}
</style>
