<script lang="ts">
	import Button from './Button.svelte';

	interface GeneratedEmail {
		subjectLines: string[];
		previewText: string;
		body: string;
		ctaText: string;
	}

	interface Props {
		result: GeneratedEmail;
		onrefine?: (command: string, section: string) => void;
		onsave?: (data: { subject: string; previewText: string; body: string; ctaText: string }) => void;
		loading?: boolean;
	}

	let { result, onrefine, onsave, loading = false }: Props = $props();

	let selectedSubject = $state(0);

	const refinementCommands = [
		'Make shorter',
		'More premium',
		'More casual',
		'More direct',
		'Use my brand voice'
	];

	function handleSave() {
		onsave?.({
			subject: result.subjectLines[selectedSubject],
			previewText: result.previewText,
			body: result.body,
			ctaText: result.ctaText
		});
	}
</script>

<div class="results">
	<section class="result-section">
		<h3 class="section-label">Subject Line</h3>
		<div class="subject-options">
			{#each result.subjectLines as subject, i (i)}
				<label class="subject-option">
					<input type="radio" name="subject" bind:group={selectedSubject} value={i} />
					<span class="subject-text">{subject}</span>
				</label>
			{/each}
		</div>
		<div class="refine-row">
			{#each refinementCommands as cmd (cmd)}
				<button type="button" class="refine-btn" disabled={loading} onclick={() => onrefine?.(cmd, 'subject')}>
					{cmd}
				</button>
			{/each}
		</div>
	</section>

	<section class="result-section">
		<h3 class="section-label">Preview Text</h3>
		<p class="preview-text">{result.previewText}</p>
	</section>

	<section class="result-section">
		<h3 class="section-label">Email Body</h3>
		<!-- eslint-disable svelte/no-at-html-tags -->
		<div class="body-preview">
			{@html result.body}
		</div>
		<!-- eslint-enable svelte/no-at-html-tags -->
		<div class="refine-row">
			{#each refinementCommands as cmd (cmd)}
				<button type="button" class="refine-btn" disabled={loading} onclick={() => onrefine?.(cmd, 'body')}>
					{cmd}
				</button>
			{/each}
		</div>
	</section>

	<section class="result-section">
		<h3 class="section-label">CTA</h3>
		<div class="cta-preview">
			<span class="cta-button">{result.ctaText}</span>
		</div>
		<div class="refine-row">
			{#each refinementCommands as cmd (cmd)}
				<button type="button" class="refine-btn" disabled={loading} onclick={() => onrefine?.(cmd, 'cta')}>
					{cmd}
				</button>
			{/each}
		</div>
	</section>

	<div class="save-actions">
		<Button onclick={handleSave}>Save & Continue</Button>
	</div>
</div>

<style>
	.results {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-section-gap);
		max-width: 640px;
	}

	.result-section {
		border: 1px solid var(--color-gray-light);
		border-radius: var(--radius-section);
		padding: var(--spacing-card-padding) 20px;
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	.section-label {
		font-size: var(--font-size-small-label);
		font-weight: 600;
		color: var(--color-gray-medium);
		text-transform: uppercase;
		letter-spacing: 0.5px;
	}

	.subject-options {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.subject-option {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 10px 12px;
		border: 1px solid var(--color-gray-light);
		border-radius: var(--radius-card);
		cursor: pointer;
		transition: border-color 0.15s ease;
	}

	.subject-option:has(input:checked) {
		border-color: var(--color-black);
	}

	.subject-option input {
		accent-color: var(--color-black);
	}

	.subject-text {
		font-size: var(--font-size-body);
		color: var(--color-gray-dark);
	}

	.preview-text {
		font-size: var(--font-size-body);
		color: var(--color-gray-dark);
		font-style: italic;
	}

	.body-preview {
		padding: 16px;
		background-color: var(--color-gray-light);
		border-radius: var(--radius-card);
		font-size: var(--font-size-body);
		color: var(--color-gray-dark);
		line-height: 1.6;
	}

	.cta-preview {
		display: flex;
		justify-content: center;
		padding: 16px;
	}

	.cta-button {
		padding: 12px 24px;
		background-color: var(--color-black);
		color: var(--color-white);
		border-radius: var(--radius-button);
		font-weight: 600;
		font-size: var(--font-size-body);
	}

	.refine-row {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.refine-btn {
		padding: 6px 12px;
		border: 1px solid var(--color-gray-light);
		border-radius: 16px;
		background: var(--color-white);
		font-family: var(--font-family);
		font-size: var(--font-size-small-label);
		color: var(--color-gray-dark);
		cursor: pointer;
		transition: all 0.15s ease;
	}

	.refine-btn:hover:not(:disabled) {
		border-color: var(--color-black);
		color: var(--color-black);
	}

	.refine-btn:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	.save-actions {
		display: flex;
		justify-content: flex-end;
	}

	@media (max-width: 768px) {
		.results {
			max-width: 100%;
		}
	}
</style>
