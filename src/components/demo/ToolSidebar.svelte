<script lang="ts">
	type Target = 'brand' | 'edit' | 'measure';
	interface Props {
		current: string;
		ongo: (id: Target) => void;
	}

	let { current, ongo }: Props = $props();

	/* Labels and icons match the dashboard's Sidebar.svelte. */
	const items: { label: string; path: string; to?: Target; on: string[] }[] = [
		{ label: 'Dashboard', path: 'M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 22V12h6v10', on: [] },
		{ label: 'Brand', path: 'M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.9 0 1.5-.7 1.5-1.5 0-1-.8-1-.8-2 0-.8.7-1.5 1.5-1.5H16c3.3 0 6-2.7 6-6 0-5-4.5-9-10-9zM8 8h.01M14 6.5h.01M6.5 12.5h.01M18 11h.01', to: 'brand', on: ['brand'] },
		{ label: 'Domains', path: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20z', on: [] },
		{ label: 'Campaigns', path: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM22 6l-10 7L2 6', to: 'edit', on: ['create', 'edit', 'design', 'check'] },
		{ label: 'Transactional', path: 'M13 2L3 14h9l-1 8 10-12h-9z', on: [] },
		{ label: 'Analytics', path: 'M12 20V10M18 20V4M6 20v-4', to: 'measure', on: ['measure'] }
	];
</script>

<div class="product-side">
	<p class="product-logo"><span>U</span>Ulak</p>
	<ul>
		{#each items as item (item.label)}
			{@const active = item.on.includes(current)}
			<li>
				<svelte:element this={item.to ? 'button' : 'span'} type={item.to ? 'button' : undefined} role={item.to ? undefined : 'presentation'} class="product-nav" class:active aria-current={active ? 'page' : undefined} onclick={() => item.to && ongo(item.to)}>
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={item.path} /></svg>
					{item.label}
				</svelte:element>
			</li>
		{/each}
	</ul>
</div>
