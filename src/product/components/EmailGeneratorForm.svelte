<script lang="ts">
	import type { EmailType } from '$lib/types/campaign.js';
	import Button from './Button.svelte';

	interface Props {
		ongenerate?: (data: { emailType: EmailType; goal: string; audience: string }) => void;
		loading?: boolean;
	}

	let { ongenerate, loading = false }: Props = $props();

	let step = $state(1);
	let emailType: EmailType = $state('marketing');
	let goal = $state('');
	let audience = $state('');

	const emailTypes: { value: EmailType; title: string; description: string }[] = [
		{ value: 'marketing', title: 'Marketing', description: 'Promote products, offers, or content.' },
		{
			value: 'announcement',
			title: 'Announcement',
			description: 'Share news, updates, or launches.'
		},
		{ value: 'follow_up', title: 'Follow-up', description: 'Re-engage or nurture leads.' },
		{
			value: 'transactional',
			title: 'Transactional',
			description: 'Triggered emails like receipts or confirmations.'
		}
	];

	function nextStep() {
		if (step < 3) step++;
	}

	function prevStep() {
		if (step > 1) step--;
	}

	function handleGenerate() {
		ongenerate?.({ emailType, goal, audience });
	}
</script>

<div class="generator-form">
	<div class="steps-indicator">
		{#each [1, 2, 3] as s (s)}
			<div class="step-dot" class:active={step >= s}></div>
		{/each}
	</div>

	{#if step === 1}
		<div class="step">
			<h2 class="step-title">Choose Email Type</h2>
			<div class="type-grid">
				{#each emailTypes as type (type.value)}
					<button
						type="button"
						class="type-card"
						class:selected={emailType === type.value}
						onclick={() => {
							emailType = type.value;
						}}
					>
						<h3 class="type-name">{type.title}</h3>
						<p class="type-desc">{type.description}</p>
					</button>
				{/each}
			</div>
			<div class="step-actions">
				<Button onclick={nextStep}>Next</Button>
			</div>
		</div>
	{:else if step === 2}
		<div class="step">
			<h2 class="step-title">Define Your Goal</h2>
			<div class="field">
				<label class="field-label" for="goal">What do you want to achieve?</label>
				<textarea id="goal" class="field-textarea" bind:value={goal} rows="4" placeholder="e.g. Announce our new pricing plan and drive upgrades"></textarea>
			</div>
			<div class="step-actions">
				<button type="button" class="back-btn" onclick={prevStep}>Back</button>
				<Button onclick={nextStep} disabled={!goal.trim()}>Next</Button>
			</div>
		</div>
	{:else}
		<div class="step">
			<h2 class="step-title">Select Audience</h2>
			<div class="field">
				<label class="field-label" for="audience">Who is this email for?</label>
				<textarea id="audience" class="field-textarea" bind:value={audience} rows="3" placeholder="e.g. Existing customers on the free plan"></textarea>
			</div>
			<div class="step-actions">
				<button type="button" class="back-btn" onclick={prevStep}>Back</button>
				<Button onclick={handleGenerate} disabled={!audience.trim() || loading}>
					{loading ? 'Generating...' : 'Generate Email'}
				</Button>
			</div>
		</div>
	{/if}
</div>

<style>
	.generator-form {
		max-width: 640px;
	}

	.steps-indicator {
		display: flex;
		gap: 8px;
		margin-bottom: var(--spacing-section-gap);
	}

	.step-dot {
		width: 32px;
		height: 4px;
		border-radius: 2px;
		background-color: var(--color-gray-light);
		transition: background-color 0.15s ease;
	}

	.step-dot.active {
		background-color: var(--color-black);
	}

	.step {
		display: flex;
		flex-direction: column;
		gap: 20px;
	}

	.step-title {
		font-size: var(--font-size-section-heading);
		font-weight: 700;
		color: var(--color-black);
	}

	.type-grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 12px;
	}

	.type-card {
		display: flex;
		flex-direction: column;
		gap: 4px;
		padding: 16px;
		border: 2px solid var(--color-gray-light);
		border-radius: var(--radius-card);
		background: var(--color-white);
		cursor: pointer;
		text-align: left;
		transition:
			border-color var(--transition-fast) ease,
			transform var(--transition-fast) var(--ease-out),
			box-shadow var(--transition-fast) ease;
	}

	.type-card:hover {
		border-color: var(--color-gray-medium);
		transform: translateY(-2px);
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
	}

	.type-card.selected {
		border-color: var(--color-black);
	}

	.type-name {
		font-size: var(--font-size-card-title);
		font-weight: 600;
		color: var(--color-black);
	}

	.type-desc {
		font-size: var(--font-size-small-label);
		color: var(--color-gray-medium);
	}

	.field {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.field-label {
		font-size: var(--font-size-small-label);
		font-weight: 600;
		color: var(--color-gray-dark);
		text-transform: uppercase;
		letter-spacing: 0.5px;
	}

	.field-textarea {
		padding: 10px 12px;
		border: 1px solid var(--color-gray-light);
		border-radius: var(--radius-card);
		font-family: var(--font-family);
		font-size: var(--font-size-body);
		color: var(--color-gray-dark);
		resize: vertical;
		outline: none;
		transition: border-color 0.15s ease;
	}

	.field-textarea:focus {
		border-color: var(--color-gray-medium);
	}

	.step-actions {
		display: flex;
		justify-content: flex-end;
		gap: 12px;
	}

	.back-btn {
		padding: 10px 20px;
		background: none;
		border: 1px solid var(--color-gray-light);
		border-radius: var(--radius-button);
		font-family: var(--font-family);
		font-size: var(--font-size-body);
		color: var(--color-gray-dark);
		cursor: pointer;
		transition: all 0.15s ease;
	}

	.back-btn:hover {
		background-color: var(--color-gray-light);
	}

	@media (max-width: 640px) {
		.generator-form {
			max-width: 100%;
		}

		.type-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
