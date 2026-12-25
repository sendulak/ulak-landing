<script lang="ts">
	import type { Stock } from '../../data/recipients';

	interface Props {
		stock: Stock;
		heading: string;
		paragraphs: string[];
		bullets?: string[];
		cta: string;
		photo?: boolean;
		photoFirst?: boolean;
	}

	let { stock, heading, paragraphs, bullets = [], cta, photo = true, photoFirst = true }: Props = $props();
</script>

{#snippet shot()}
	<img src="/demo/dark-mode.svg" alt="The app in dark mode" width="1200" height="600" class="block h-auto w-full rounded-md" loading="lazy" />
{/snippet}

<div class="flex h-full flex-col gap-3 rounded-[0.5rem_0.65rem_0.45rem_0.6rem] bg-white p-4 text-[0.875rem] leading-snug text-ink" data-stock={stock}>
	<p class="text-base font-bold tracking-[-0.04em]">northwind</p>
	{#if photo && photoFirst}{@render shot()}{/if}
	<p class="text-lg font-bold leading-tight tracking-[-0.025em]">{heading}</p>
	{#each paragraphs as text, i (i)}<p class="text-muted">{text}</p>{/each}
	{#if bullets.length}
		<ul class="grid list-disc gap-1 pl-4 text-muted">
			{#each bullets as bullet (bullet)}<li>{bullet}</li>{/each}
		</ul>
	{/if}
	{#if photo && !photoFirst}{@render shot()}{/if}
	<p class="mt-auto pt-1"><span class="inline-block rounded-md px-3.5 py-2 font-semibold text-white" style="background: var(--stock-ink)">{cta}</span></p>
</div>
