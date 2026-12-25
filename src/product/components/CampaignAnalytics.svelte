<script lang="ts">
	import type { EmailMetrics } from '$lib/types/analytics.js';
	import StatCard from './StatCard.svelte';
	import EmptyState from './EmptyState.svelte';
	import analyticsEmpty from '$lib/assets/illustrations/analytics-empty.svg';

	interface CampaignMetric {
		id: string;
		name: string;
		sentAt: Date;
		metrics: EmailMetrics;
	}

	interface Props {
		campaigns: CampaignMetric[];
		onselect?: (id: string) => void;
	}

	let { campaigns, onselect }: Props = $props();

	let selectedId: string | null = $state(null);

	const selectedCampaign = $derived(campaigns.find((c) => c.id === selectedId));

	function percentage(part: number, total: number): string {
		if (total === 0) return '0%';
		return `${Math.round((part / total) * 100)}%`;
	}
</script>

<div class="analytics">
	{#if campaigns.length === 0}
		<EmptyState
			title="No analytics data yet"
			description="Send your first campaign to start seeing metrics."
			illustration={analyticsEmpty}
		/>
	{:else}
		<div class="campaign-list">
			{#each campaigns as campaign (campaign.id)}
				<button
					type="button"
					class="campaign-row"
					class:selected={selectedId === campaign.id}
					onclick={() => {
						selectedId = campaign.id;
						onselect?.(campaign.id);
					}}
				>
					<div class="campaign-info">
						<span class="campaign-name">{campaign.name}</span>
						<span class="campaign-date">{campaign.sentAt.toLocaleDateString()}</span>
					</div>
					<div class="campaign-summary">
						<span class="metric">{campaign.metrics.sent} sent</span>
						<span class="metric">{percentage(campaign.metrics.opens, campaign.metrics.delivered)} opens</span>
						<span class="metric">{percentage(campaign.metrics.clicks, campaign.metrics.delivered)} clicks</span>
					</div>
				</button>
			{/each}
		</div>

		{#if selectedCampaign}
			<div class="detail-panel">
				<h3 class="detail-title">{selectedCampaign.name}</h3>
				<div class="stats-grid">
					<StatCard value={selectedCampaign.metrics.sent} label="Sent" />
					<StatCard value={selectedCampaign.metrics.delivered} label="Delivered" />
					<StatCard value={selectedCampaign.metrics.opens} label="Opened" />
					<StatCard value={selectedCampaign.metrics.clicks} label="Clicked" />
					<StatCard value={selectedCampaign.metrics.bounced} label="Bounced" />
					<StatCard value={selectedCampaign.metrics.unsubscribed} label="Unsubscribed" />
				</div>
			</div>
		{/if}
	{/if}
</div>

<style>
	.analytics {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-section-gap);
	}

	.campaign-list {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.campaign-row {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 16px 20px;
		border: 1px solid var(--color-gray-light);
		border-radius: var(--radius-card);
		background: var(--color-white);
		cursor: pointer;
		transition: all 0.15s ease;
		text-align: left;
		width: 100%;
	}

	.campaign-row:hover {
		border-color: var(--color-gray-medium);
	}

	.campaign-row.selected {
		border-color: var(--color-black);
	}

	.campaign-info {
		display: flex;
		flex-direction: column;
		gap: 2px;
	}

	.campaign-name {
		font-size: var(--font-size-card-title);
		font-weight: 600;
		color: var(--color-black);
	}

	.campaign-date {
		font-size: var(--font-size-small-label);
		color: var(--color-gray-medium);
	}

	.campaign-summary {
		display: flex;
		gap: 16px;
	}

	.metric {
		font-size: var(--font-size-small-label);
		color: var(--color-gray-medium);
	}

	.detail-panel {
		border: 1px solid var(--color-gray-light);
		border-radius: var(--radius-section);
		padding: 20px;
	}

	.detail-title {
		font-size: var(--font-size-card-title);
		font-weight: 700;
		color: var(--color-black);
		margin-bottom: 16px;
	}

	.stats-grid {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 12px;
	}

	@media (max-width: 1024px) {
		.stats-grid {
			grid-template-columns: repeat(2, 1fr);
		}
	}

	@media (max-width: 640px) {
		.stats-grid {
			grid-template-columns: 1fr;
		}

		.campaign-row {
			flex-direction: column;
			gap: 8px;
		}

		.campaign-summary {
			flex-wrap: wrap;
			gap: 8px;
		}
	}
</style>
