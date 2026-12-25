<script lang="ts">
	import type { GlobalStyles } from '$lib/types/blocks.js';

	interface Props {
		styles: GlobalStyles;
		onchange: (styles: GlobalStyles) => void;
	}

	let { styles, onchange }: Props = $props();

	const fontOptions = [
		'Arial, Helvetica, sans-serif',
		'Helvetica, Arial, sans-serif',
		'Georgia, serif',
		'Verdana, Geneva, sans-serif',
		'Tahoma, Geneva, sans-serif'
	];

	function update<K extends keyof GlobalStyles>(key: K, value: GlobalStyles[K]) {
		onchange({ ...styles, [key]: value });
	}
</script>

<div class="styles-panel">
	<h3 class="panel-title">Global Styles</h3>

	<label class="field-label">Email Background</label>
	<div class="color-row">
		<input
			type="color"
			value={styles.bgColor}
			oninput={(e) => update('bgColor', e.currentTarget.value)}
		/>
		<input
			type="text"
			class="field-input"
			value={styles.bgColor}
			oninput={(e) => update('bgColor', e.currentTarget.value)}
		/>
	</div>

	<label class="field-label">Content Background</label>
	<div class="color-row">
		<input
			type="color"
			value={styles.contentBgColor}
			oninput={(e) => update('contentBgColor', e.currentTarget.value)}
		/>
		<input
			type="text"
			class="field-input"
			value={styles.contentBgColor}
			oninput={(e) => update('contentBgColor', e.currentTarget.value)}
		/>
	</div>

	<label class="field-label">Font Family</label>
	<select
		class="field-select"
		value={styles.fontFamily}
		onchange={(e) => update('fontFamily', e.currentTarget.value)}
	>
		{#each fontOptions as font (font)}
			<option value={font}>{font.split(',')[0]}</option>
		{/each}
	</select>

	<label class="field-label">Font Size ({styles.fontSize}px)</label>
	<input
		type="range"
		min="12"
		max="24"
		value={styles.fontSize}
		oninput={(e) => update('fontSize', parseInt(e.currentTarget.value))}
	/>

	<label class="field-label">Text Color</label>
	<div class="color-row">
		<input
			type="color"
			value={styles.textColor}
			oninput={(e) => update('textColor', e.currentTarget.value)}
		/>
		<input
			type="text"
			class="field-input"
			value={styles.textColor}
			oninput={(e) => update('textColor', e.currentTarget.value)}
		/>
	</div>

	<label class="field-label">Link Color</label>
	<div class="color-row">
		<input
			type="color"
			value={styles.linkColor}
			oninput={(e) => update('linkColor', e.currentTarget.value)}
		/>
		<input
			type="text"
			class="field-input"
			value={styles.linkColor}
			oninput={(e) => update('linkColor', e.currentTarget.value)}
		/>
	</div>

	<label class="field-label">Content Width ({styles.contentWidth}px)</label>
	<input
		type="range"
		min="500"
		max="700"
		step="10"
		value={styles.contentWidth}
		oninput={(e) => update('contentWidth', parseInt(e.currentTarget.value))}
	/>
</div>

<style>
	.styles-panel {
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding: 16px;
		background: var(--color-white);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-section);
	}

	.panel-title {
		font-size: 14px;
		font-weight: 600;
		margin: 0 0 8px;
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
</style>
