<script lang="ts">
	import type { BrandProfile } from '$lib/types/brand.js';
	import { api } from '$lib/api.js';

	type ExtractedBrand = Omit<BrandProfile, 'id' | 'createdAt' | 'updatedAt'> & {
		scraped: boolean;
	};

	interface Props {
		onapply: (profile: Partial<BrandProfile>) => void;
	}

	let { onapply }: Props = $props();

	let url = $state('');
	let extracting = $state(false);
	let extracted: ExtractedBrand | null = $state(null);
	let error = $state('');
	let showPreview = $state(false);

	async function handleExtract() {
		if (!url.trim()) return;

		let normalizedUrl = url.trim();
		if (!normalizedUrl.startsWith('http')) {
			normalizedUrl = `https://${normalizedUrl}`;
		}

		extracting = true;
		error = '';
		extracted = null;
		showPreview = false;

		try {
			const res = await api.post<ExtractedBrand>('/api/brand/extract', { url: normalizedUrl });
			if (res.error) {
				error = res.error;
			} else if (res.data) {
				extracted = res.data;
				showPreview = true;
			}
		} catch {
			error = 'Failed to extract brand info. Try again.';
		} finally {
			extracting = false;
		}
	}

	function handleApply() {
		if (!extracted) return;
		const { scraped: _, ...profile } = extracted;
		onapply(profile);
		showPreview = false;
		extracted = null;
		url = '';
	}

	function handleDismiss() {
		showPreview = false;
		extracted = null;
	}
</script>

<div class="brand-extractor">
	<div class="extract-row">
		<input
			type="url"
			class="url-input"
			bind:value={url}
			placeholder="Enter your website URL..."
			onkeydown={(e) => {
				if (e.key === 'Enter') {
					e.preventDefault();
					handleExtract();
				}
			}}
			disabled={extracting}
		/>
		<button
			type="button"
			class="extract-btn"
			onclick={handleExtract}
			disabled={extracting || !url.trim()}
		>
			{extracting ? 'Analyzing...' : 'Auto-fill from URL'}
		</button>
	</div>

	{#if extracting}
		<div class="extract-status">
			<div class="spinner"></div>
			<span>Analyzing your website with AI...</span>
		</div>
	{/if}

	{#if error}
		<p class="extract-error">{error}</p>
	{/if}

	{#if showPreview && extracted}
		<div class="preview-panel">
			<div class="preview-header">
				<h3 class="preview-title">Extracted Brand Info</h3>
				{#if !extracted.scraped}
					<span class="fallback-badge">Based on AI knowledge (page could not be fetched)</span>
				{/if}
			</div>

			<div class="preview-grid">
				<div class="preview-section">
					<h4 class="preview-section-title">Company Info</h4>
					<div class="preview-field">
						<span class="preview-label">Company Name</span>
						<span class="preview-value">{extracted.companyName || '(not found)'}</span>
					</div>
					<div class="preview-field">
						<span class="preview-label">Product Description</span>
						<span class="preview-value">{extracted.productDescription || '(not found)'}</span>
					</div>
					<div class="preview-field">
						<span class="preview-label">Target Audience</span>
						<span class="preview-value">{extracted.targetAudience || '(not found)'}</span>
					</div>
				</div>

				<div class="preview-section">
					<h4 class="preview-section-title">Tone & Voice</h4>
					<div class="preview-field">
						<span class="preview-label">Tone</span>
						<span class="preview-value tone-badge">{extracted.toneOfVoice}</span>
					</div>
					{#if extracted.wordsToUse.length}
						<div class="preview-field">
							<span class="preview-label">Words to Use</span>
							<div class="tag-list">
								{#each extracted.wordsToUse as word (word)}
									<span class="tag use">{word}</span>
								{/each}
							</div>
						</div>
					{/if}
					{#if extracted.wordsToAvoid.length}
						<div class="preview-field">
							<span class="preview-label">Words to Avoid</span>
							<div class="tag-list">
								{#each extracted.wordsToAvoid as word (word)}
									<span class="tag avoid">{word}</span>
								{/each}
							</div>
						</div>
					{/if}
				</div>

				<div class="preview-section">
					<h4 class="preview-section-title">Visual Identity</h4>
					{#if extracted.brandColors.length}
						<div class="preview-field">
							<span class="preview-label">Brand Colors</span>
							<div class="color-chips">
								{#each extracted.brandColors as color (color)}
									<span class="color-chip" style="background-color:{color};" title={color}></span>
								{/each}
							</div>
						</div>
					{/if}
					{#if extracted.logoUrl}
						<div class="preview-field">
							<span class="preview-label">Logo</span>
							<img src={extracted.logoUrl} alt="Logo" class="logo-preview" />
						</div>
					{/if}
					<div class="preview-field">
						<span class="preview-label">CTA Style</span>
						<span class="preview-value">{extracted.ctaStyle}</span>
					</div>
				</div>
			</div>

			<div class="preview-actions">
				<button type="button" class="dismiss-btn" onclick={handleDismiss}>Dismiss</button>
				<button type="button" class="apply-btn" onclick={handleApply}>
					Apply to Brand Profile
				</button>
			</div>
		</div>
	{/if}
</div>

<style>
	.brand-extractor {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	.extract-row {
		display: flex;
		gap: 8px;
	}

	.url-input {
		flex: 1;
		padding: 10px 12px;
		border: 1px solid var(--color-gray-light);
		border-radius: var(--radius-card);
		font-family: var(--font-family);
		font-size: var(--font-size-body);
		color: var(--color-gray-dark);
		background-color: var(--color-white);
		outline: none;
		transition: border-color var(--transition-fast) ease;
	}

	.url-input:focus {
		border-color: var(--color-gray-medium);
	}

	.extract-btn {
		padding: 10px 20px;
		background-color: var(--color-black);
		color: var(--color-white);
		border: none;
		border-radius: var(--radius-button);
		font-family: var(--font-family);
		font-size: var(--font-size-body);
		font-weight: 600;
		cursor: pointer;
		white-space: nowrap;
		transition: opacity var(--transition-fast) ease;
	}

	.extract-btn:hover:not(:disabled) {
		opacity: 0.85;
	}

	.extract-btn:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	.extract-status {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 10px 16px;
		background: var(--color-gray-light);
		border-radius: var(--radius-card);
		font-size: var(--font-size-body);
		color: var(--color-gray-dark);
	}

	.spinner {
		width: 16px;
		height: 16px;
		border: 2px solid var(--color-gray-medium);
		border-top-color: var(--color-black);
		border-radius: 50%;
		animation: spin 0.6s linear infinite;
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	.extract-error {
		padding: 8px 12px;
		background: #fee2e2;
		color: #991b1b;
		border-radius: var(--radius-card);
		font-size: var(--font-size-body);
		font-weight: 600;
	}

	.preview-panel {
		border: 1px solid var(--color-gray-light);
		border-radius: var(--radius-section);
		padding: 20px;
		background: var(--color-white);
	}

	.preview-header {
		display: flex;
		align-items: center;
		gap: 12px;
		margin-bottom: 16px;
		flex-wrap: wrap;
	}

	.preview-title {
		font-size: var(--font-size-card-title);
		font-weight: 700;
		color: var(--color-black);
		margin: 0;
	}

	.fallback-badge {
		font-size: 11px;
		font-weight: 600;
		padding: 3px 8px;
		background: #fef3c7;
		color: #92400e;
		border-radius: 9999px;
	}

	.preview-grid {
		display: flex;
		flex-direction: column;
		gap: 16px;
		margin-bottom: 16px;
	}

	.preview-section {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.preview-section-title {
		font-size: 12px;
		font-weight: 600;
		text-transform: uppercase;
		color: var(--color-gray-medium);
		letter-spacing: 0.5px;
		margin: 0;
		padding-bottom: 4px;
		border-bottom: 1px solid var(--color-gray-light);
	}

	.preview-field {
		display: flex;
		flex-direction: column;
		gap: 2px;
	}

	.preview-label {
		font-size: 12px;
		font-weight: 600;
		color: var(--color-gray-medium);
	}

	.preview-value {
		font-size: var(--font-size-body);
		color: var(--color-gray-dark);
	}

	.tone-badge {
		display: inline-block;
		padding: 2px 10px;
		background: var(--color-gray-light);
		border-radius: 9999px;
		font-weight: 600;
		font-size: 13px;
		text-transform: capitalize;
		width: fit-content;
	}

	.tag-list {
		display: flex;
		flex-wrap: wrap;
		gap: 4px;
	}

	.tag {
		padding: 2px 8px;
		border-radius: 4px;
		font-size: 12px;
		font-weight: 600;
	}

	.tag.use {
		background: #d1fae5;
		color: #065f46;
	}

	.tag.avoid {
		background: #fee2e2;
		color: #991b1b;
	}

	.color-chips {
		display: flex;
		gap: 6px;
	}

	.color-chip {
		width: 28px;
		height: 28px;
		border-radius: 6px;
		border: 1px solid var(--color-gray-light);
	}

	.logo-preview {
		max-width: 120px;
		max-height: 60px;
		object-fit: contain;
		border-radius: 4px;
	}

	.preview-actions {
		display: flex;
		justify-content: flex-end;
		gap: 8px;
		padding-top: 12px;
		border-top: 1px solid var(--color-gray-light);
	}

	.dismiss-btn {
		padding: 8px 16px;
		border: 1px solid var(--color-gray-light);
		border-radius: var(--radius-button);
		background: var(--color-white);
		font-family: var(--font-family);
		font-size: var(--font-size-body);
		font-weight: 600;
		color: var(--color-gray-dark);
		cursor: pointer;
		transition: background var(--transition-fast) ease;
	}

	.dismiss-btn:hover {
		background: var(--color-gray-light);
	}

	.apply-btn {
		padding: 8px 20px;
		background-color: var(--color-black);
		color: var(--color-white);
		border: none;
		border-radius: var(--radius-button);
		font-family: var(--font-family);
		font-size: var(--font-size-body);
		font-weight: 600;
		cursor: pointer;
		transition: opacity var(--transition-fast) ease;
	}

	.apply-btn:hover {
		opacity: 0.85;
	}

	@media (max-width: 640px) {
		.extract-row {
			flex-direction: column;
		}
	}
</style>
