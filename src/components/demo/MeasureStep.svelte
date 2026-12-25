<script lang="ts">
	import { onMount } from 'svelte';
	import CampaignAnalytics from '../../product/components/CampaignAnalytics.svelte';
	import { campaigns } from '../../data/demo';

	let root: HTMLDivElement | undefined = $state();

	/* Open the first campaign, so the screen starts with results. */
	onMount(() => root?.querySelector<HTMLButtonElement>('.campaign-row')?.click());
</script>

<div class="step-head"><h3>Analytics</h3><p>Track your email performance and engagement.</p></div>
<div bind:this={root}><CampaignAnalytics {campaigns} /></div>
