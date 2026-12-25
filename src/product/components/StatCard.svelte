<script lang="ts">
	interface Props {
		value: string | number;
		label: string;
	}

	let { value, label }: Props = $props();
</script>

<div class="stat-card">
	<span class="stat-value">{value}</span>
	<span class="stat-label">{label}</span>
</div>

<style>
	.stat-card {
		display: flex;
		flex-direction: column;
		gap: 4px;
		background-color: var(--color-gray-light);
		border-radius: var(--radius-section);
		padding: 20px 24px;
		min-width: 160px;
	}

	.stat-value {
		font-size: 36px;
		font-weight: 700;
		color: var(--color-black);
		line-height: 1;
	}

	.stat-label {
		font-size: var(--font-size-body);
		color: var(--color-gray-dark);
	}
</style>
