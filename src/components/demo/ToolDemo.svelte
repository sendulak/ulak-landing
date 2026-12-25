<script lang="ts">
	import '../../product/frame.css';
	import { audiences } from '../../data/demo';
	import CampaignDesk from './CampaignDesk.svelte';
	import ToolSidebar from './ToolSidebar.svelte';

	const steps = [
		{ id: 'brand', label: 'Brand', note: 'Paste your website. ulak picks up your voice and colors.' },
		{ id: 'create', label: 'Create', note: 'Pick a type, a goal and an audience. Get a first draft.' },
		{ id: 'edit', label: 'Edit', note: 'Give instructions, then look through the emails people will get.' },
		{ id: 'design', label: 'Design', note: 'Drag blocks, change styles, or switch to code.' },
		{ id: 'check', label: 'Check', note: 'See it on a phone and catch problems before you send.' },
		{ id: 'measure', label: 'Measure', note: 'Open a campaign to see what happened.' }
	] as const;
	type StepId = (typeof steps)[number]['id'];

	let current: StepId = $state('edit');
	let name = $state('Dark mode launch');
	let audience = $state(audiences[0]);
	let notice = $state('');
	let body: HTMLDivElement | undefined = $state();

	const index = $derived(steps.findIndex((s) => s.id === current));

	function go(id: StepId) {
		current = id;
		notice = '';
		body?.scrollTo({ top: 0 });
	}
</script>

<div class="mb-4 flex flex-wrap items-center gap-x-6 gap-y-3">
	<ol class="-mx-1 flex max-w-full gap-1 overflow-x-auto p-1" aria-label="Campaign steps">
		{#each steps as step, i (step.id)}
			<li>
				<button type="button" class="flex min-h-11 items-center gap-2 rounded-lg px-3 font-semibold transition-colors duration-150 {current === step.id ? 'bg-ink text-white' : 'hover:bg-surface'}" aria-current={current === step.id ? 'step' : undefined} onclick={() => go(step.id)}>
					<span class="text-sm opacity-65">{i + 1}</span>{step.label}
				</button>
			</li>
		{/each}
	</ol>
	<p class="text-muted" aria-live="polite">{steps[index].note}</p>
</div>

<div class="product-frame">
	<ToolSidebar {current} ongo={go} />
	<div class="product-main">
		<div class="product-bar">
			<p class="product-title">{name || 'Untitled campaign'} <span class="product-badge">Draft</span></p>
			<div class="product-actions">
				<span role="status">{notice}</span>
				<button type="button" class="product-button quiet" onclick={() => go('check')}>Preview</button>
				<button type="button" class="product-button" onclick={() => (notice = 'This is a demo. Nothing was sent.')}>Send campaign</button>
			</div>
		</div>
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div class="product-body" bind:this={body} tabindex="0" role="region" aria-label="{steps[index].label} screen">
			{#if current === 'edit'}
				<CampaignDesk bind:name bind:audience />
			{:else if current === 'brand'}
				{#await import('./BrandStep.svelte') then { default: Step }}<Step />{/await}
			{:else if current === 'create'}
				{#await import('./CreateStep.svelte') then { default: Step }}<Step onsave={() => go('edit')} />{/await}
			{:else if current === 'design'}
				{#await import('./DesignStep.svelte') then { default: Step }}<Step />{/await}
			{:else if current === 'check'}
				{#await import('./CheckStep.svelte') then { default: Step }}<Step />{/await}
			{:else}
				{#await import('./MeasureStep.svelte') then { default: Step }}<Step />{/await}
			{/if}
		</div>
	</div>
</div>
