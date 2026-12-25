<script lang="ts">
	import Button from './Button.svelte';

	interface Props {
		title: string;
		description: string;
		illustration?: string;
		actionLabel?: string;
		onaction?: () => void;
	}

	let { title, description, illustration, actionLabel, onaction }: Props = $props();
</script>

<div class="empty-state">
	{#if illustration}
		<img class="empty-illustration" src={illustration} alt="" />
	{:else}
		<div class="empty-icon">
			<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
				<circle cx="12" cy="12" r="10" />
				<line x1="12" y1="8" x2="12" y2="12" />
				<line x1="12" y1="16" x2="12.01" y2="16" />
			</svg>
		</div>
	{/if}
	<h3 class="empty-title">{title}</h3>
	<p class="empty-desc">{description}</p>
	{#if actionLabel && onaction}
		<div class="empty-action">
			<Button onclick={onaction}>{actionLabel}</Button>
		</div>
	{/if}
</div>

<style>
	.empty-state {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 12px;
		padding: 48px 24px;
		background-color: var(--color-gray-light);
		border-radius: var(--radius-section);
		text-align: center;
		animation: fadeIn var(--transition-slow) var(--ease-out);
	}

	.empty-illustration {
		width: 160px;
		height: auto;
		margin-bottom: 8px;
		animation: scaleIn 400ms var(--ease-out);
	}

	@keyframes fadeIn {
		from { opacity: 0; }
		to { opacity: 1; }
	}

	@keyframes scaleIn {
		from { opacity: 0; transform: scale(0.9); }
		to { opacity: 1; transform: scale(1); }
	}

	.empty-icon {
		width: 48px;
		height: 48px;
		color: var(--color-gray-medium);
		margin-bottom: 4px;
	}

	.empty-icon svg {
		width: 100%;
		height: 100%;
	}

	.empty-title {
		font-size: var(--font-size-card-title);
		font-weight: 600;
		color: var(--color-black);
	}

	.empty-desc {
		color: var(--color-gray-medium);
		font-size: var(--font-size-body);
		max-width: 360px;
	}

	.empty-action {
		margin-top: 8px;
	}

	@media (max-width: 640px) {
		.empty-state {
			padding: 32px 20px;
		}

		.empty-illustration {
			width: 120px;
		}
	}
</style>
