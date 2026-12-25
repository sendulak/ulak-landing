<script lang="ts">
	type ViewMode = 'desktop' | 'mobile' | 'text';

	interface Props {
		html: string;
		plainText?: string;
	}

	let { html, plainText = '' }: Props = $props();
	let viewMode: ViewMode = $state('desktop');
	let iframeEl: HTMLIFrameElement | undefined = $state();

	const viewModes: { value: ViewMode; label: string }[] = [
		{ value: 'desktop', label: 'Desktop' },
		{ value: 'mobile', label: 'Mobile' },
		{ value: 'text', label: 'Plain Text' }
	];

	$effect(() => {
		if (iframeEl && viewMode !== 'text') {
			const doc = iframeEl.contentDocument;
			if (doc) {
				doc.open();
				doc.write(html);
				doc.close();
			}
		}
	});
</script>

<div class="email-preview">
	<div class="preview-tabs">
		{#each viewModes as mode (mode.value)}
			<button
				type="button"
				class="tab-btn"
				class:active={viewMode === mode.value}
				onclick={() => {
					viewMode = mode.value;
				}}
			>
				{mode.label}
			</button>
		{/each}
	</div>

	<div class="preview-container">
		{#if viewMode === 'text'}
			<pre class="text-preview">{plainText || 'No plain text version available.'}</pre>
		{:else}
			<div class="iframe-wrapper" class:mobile={viewMode === 'mobile'}>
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
	.email-preview {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}

	.preview-tabs {
		display: flex;
		gap: 4px;
		background-color: var(--color-gray-light);
		border-radius: var(--radius-card);
		padding: 4px;
		width: fit-content;
	}

	.tab-btn {
		padding: 8px 16px;
		border: none;
		border-radius: 6px;
		background: transparent;
		font-family: var(--font-family);
		font-size: var(--font-size-small-label);
		font-weight: 600;
		color: var(--color-gray-medium);
		cursor: pointer;
		transition: all 0.15s ease;
	}

	.tab-btn.active {
		background-color: var(--color-white);
		color: var(--color-black);
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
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
		width: 600px;
		background-color: var(--color-white);
		border-radius: var(--radius-card);
		overflow: hidden;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
		transition: width 0.3s ease;
	}

	.iframe-wrapper.mobile {
		width: 375px;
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
