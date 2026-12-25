<script lang="ts">
	import { browser } from '$app/environment';
	import { htmlToPlainText } from '$lib/utils/htmlToPlainText.js';

	type ViewMode = 'desktop' | 'mobile' | 'dark' | 'text' | 'inbox';

	interface Props {
		html: string;
		subject?: string;
		fromName?: string;
		variables?: Record<string, string>;
		templateId?: string;
		viewMode?: ViewMode;
		showToolbar?: boolean;
	}

	let {
		html,
		subject = '',
		fromName = '',
		variables = {},
		templateId = '',
		viewMode: externalViewMode,
		showToolbar = true
	}: Props = $props();

	let internalViewMode: ViewMode = $state('desktop');
	let customWidth: number = $state(600);
	let iframeEl: HTMLIFrameElement | undefined = $state();
	let showVariables = $state(false);
	let sampleValues: Record<string, string> = $state({});
	let debounceTimer: ReturnType<typeof setTimeout> | undefined;

	const viewMode = $derived(externalViewMode ?? internalViewMode);

	const viewModes: { value: ViewMode; label: string }[] = [
		{ value: 'desktop', label: 'Desktop' },
		{ value: 'mobile', label: 'Mobile' },
		{ value: 'dark', label: 'Dark' },
		{ value: 'text', label: 'Text' },
		{ value: 'inbox', label: 'Inbox' }
	];

	if (browser && templateId) {
		try {
			const stored = localStorage.getItem(`preview-vars-${templateId}`);
			if (stored) sampleValues = JSON.parse(stored);
		} catch {
			// ignore
		}
	}

	function substituteVariables(source: string): string {
		const merged = { ...variables, ...sampleValues };
		return source.replace(/\{\{(\w+)\}\}/g, (_match, key: string) => {
			return merged[key] ?? `{{${key}}}`;
		});
	}

	function getDetectedVariables(): string[] {
		const matches = html.matchAll(/\{\{(\w+)\}\}/g);
		const names = new Set<string>();
		for (const m of matches) names.add(m[1]);
		return [...names];
	}

	function saveSampleValues(): void {
		if (browser && templateId) {
			localStorage.setItem(`preview-vars-${templateId}`, JSON.stringify(sampleValues));
		}
	}

	function getPreviewHtml(): string {
		const processed = substituteVariables(html);

		if (viewMode === 'dark') {
			return processed.replace(
				'</head>',
				`<style>
					:root { color-scheme: dark; }
					body { background-color: #1a1a1a !important; color: #e5e5e5 !important; }
					table { color: #e5e5e5 !important; }
					td { color: #e5e5e5 !important; }
					a { color: #93c5fd !important; }
				</style></head>`
			);
		}

		if (viewMode === 'inbox') {
			const previewText = substituteVariables(subject).slice(0, 90);
			return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
				body { margin:0; font-family: Arial, sans-serif; background: #f5f5f5; }
				.inbox-frame { max-width: 700px; margin: 0 auto; background: #fff; }
				.inbox-header { padding: 12px 16px; border-bottom: 1px solid #e5e7eb; }
				.inbox-from { font-weight: 600; font-size: 14px; color: #111; }
				.inbox-subject { font-size: 14px; color: #111; margin-top: 2px; }
				.inbox-preview-text { font-size: 13px; color: #6b7280; margin-top: 2px; }
				.inbox-body { padding: 0; }
			</style></head><body>
			<div class="inbox-frame">
				<div class="inbox-header">
					<div class="inbox-from">${fromName || 'Sender'}</div>
					<div class="inbox-subject">${substituteVariables(subject) || 'No subject'}</div>
					<div class="inbox-preview-text">${previewText}...</div>
				</div>
				<div class="inbox-body">${processed}</div>
			</div></body></html>`;
		}

		return processed;
	}

	function getPreviewWidth(): number {
		if (viewMode === 'mobile') return 375;
		if (viewMode === 'desktop' || viewMode === 'dark') return customWidth;
		return 700;
	}

	$effect(() => {
		if (!iframeEl || viewMode === 'text') return;

		const _html = html;
		const _vars = sampleValues;
		const _mode = viewMode;
		const _width = customWidth;

		if (debounceTimer) clearTimeout(debounceTimer);
		debounceTimer = setTimeout(() => {
			const doc = iframeEl?.contentDocument;
			if (doc) {
				doc.open();
				doc.write(getPreviewHtml());
				doc.close();
			}
		}, 300);
	});
</script>

<div class="live-preview">
	{#if showToolbar}
		<div class="preview-toolbar">
			<div class="preview-tabs">
				{#each viewModes as mode (mode.value)}
					<button
						type="button"
						class="tab-btn"
						class:active={viewMode === mode.value}
						onclick={() => {
							internalViewMode = mode.value;
						}}
					>
						{mode.label}
					</button>
				{/each}
			</div>

			<div class="toolbar-actions">
				{#if viewMode !== 'text' && viewMode !== 'inbox'}
					<label class="width-slider">
						<span class="slider-label">{getPreviewWidth()}px</span>
						<input
							type="range"
							min="320"
							max="800"
							bind:value={customWidth}
							disabled={viewMode === 'mobile'}
						/>
					</label>
				{/if}

				<button type="button" class="var-toggle" onclick={() => (showVariables = !showVariables)}>
					Variables
				</button>
			</div>
		</div>
	{/if}

	{#if showVariables}
		<div class="variables-panel">
			{#each getDetectedVariables() as varName (varName)}
				<div class="var-row">
					<label class="var-label">{'{{' + varName + '}}'}</label>
					<input
						type="text"
						class="var-input"
						placeholder="Sample value..."
						bind:value={sampleValues[varName]}
						oninput={saveSampleValues}
					/>
				</div>
			{/each}
			{#if getDetectedVariables().length === 0}
				<p class="var-empty">No variables detected in the template.</p>
			{/if}
		</div>
	{/if}

	<div class="preview-container">
		{#if viewMode === 'text'}
			<pre class="text-preview">{substituteVariables(htmlToPlainText(html)) ||
					'No content.'}</pre>
		{:else}
			<div class="iframe-wrapper" style="width: {getPreviewWidth()}px;">
				<iframe
					bind:this={iframeEl}
					title="Email preview"
					sandbox="allow-same-origin"
					class="preview-iframe"
				></iframe>
			</div>
		{/if}
	</div>
</div>

<style>
	.live-preview {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	.preview-toolbar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		flex-wrap: wrap;
	}

	.preview-tabs {
		display: flex;
		gap: 4px;
		background-color: var(--color-gray-light);
		border-radius: var(--radius-card);
		padding: 4px;
	}

	.tab-btn {
		padding: 6px 12px;
		border: none;
		border-radius: 6px;
		background: transparent;
		font-family: var(--font-family);
		font-size: var(--font-size-small-label);
		font-weight: 600;
		color: var(--color-gray-medium);
		cursor: pointer;
		transition: all var(--transition-fast) ease;
	}

	.tab-btn.active {
		background-color: var(--color-white);
		color: var(--color-black);
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
	}

	.toolbar-actions {
		display: flex;
		align-items: center;
		gap: 12px;
	}

	.width-slider {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.slider-label {
		font-size: var(--font-size-small-label);
		color: var(--color-gray-medium);
		font-weight: 600;
		min-width: 50px;
		text-align: right;
	}

	.width-slider input[type='range'] {
		width: 120px;
		accent-color: var(--color-black);
	}

	.var-toggle {
		padding: 6px 12px;
		border: 1px solid var(--color-gray-light);
		border-radius: var(--radius-button);
		background: var(--color-white);
		font-family: var(--font-family);
		font-size: var(--font-size-small-label);
		font-weight: 600;
		color: var(--color-gray-dark);
		cursor: pointer;
		transition: all var(--transition-fast) ease;
	}

	.var-toggle:hover {
		background-color: var(--color-gray-light);
	}

	.variables-panel {
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding: 12px;
		border: 1px solid var(--color-gray-light);
		border-radius: var(--radius-card);
		background-color: var(--color-gray-light);
	}

	.var-row {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.var-label {
		font-family: monospace;
		font-size: 12px;
		color: var(--color-gray-dark);
		min-width: 140px;
	}

	.var-input {
		flex: 1;
		padding: 6px 8px;
		border: 1px solid var(--color-gray-light);
		border-radius: 6px;
		font-family: var(--font-family);
		font-size: 13px;
	}

	.var-input:focus {
		outline: none;
		border-color: var(--color-black);
	}

	.var-empty {
		font-size: 13px;
		color: var(--color-gray-medium);
		margin: 0;
	}

	.preview-container {
		border: 1px solid var(--color-gray-light);
		border-radius: var(--radius-section);
		background-color: var(--color-gray-light);
		padding: 24px;
		display: flex;
		justify-content: center;
		min-height: 400px;
	}

	.iframe-wrapper {
		background-color: var(--color-white);
		border-radius: var(--radius-card);
		overflow: hidden;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
		transition: width var(--transition-fast) ease;
		max-width: 100%;
	}

	.preview-iframe {
		width: 100%;
		height: 500px;
		border: none;
	}

	.text-preview {
		width: 100%;
		max-width: 600px;
		background-color: var(--color-white);
		border-radius: var(--radius-card);
		padding: 24px;
		font-family: monospace;
		font-size: var(--font-size-body);
		color: var(--color-gray-dark);
		white-space: pre-wrap;
		word-break: break-word;
		line-height: 1.6;
	}
</style>
