<script lang="ts">
	import type { Recipient } from '../../data/recipients';
	import EmailBody from './EmailBody.svelte';

	let { person }: { person: Recipient } = $props();
</script>

<article class="flex h-full flex-col p-3" style="background: var(--stock-tint); box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--stock) 55%, transparent)" data-stock={person.stock}>
	<header class="flex items-center gap-2.5 px-1 pt-1">
		<span class="grid size-8 shrink-0 place-items-center rounded-full font-bold text-white" style="background: var(--stock-ink)" aria-hidden="true">{person.name[0]}</span>
		<div class="min-w-0">
			<h3 class="font-semibold leading-tight">{person.name}</h3>
			<p class="text-[0.8rem] leading-tight" style="color: var(--stock-ink)">{person.fact}</p>
		</div>
	</header>
	<p class="mt-3 mb-3 px-1 text-[0.875rem] font-semibold leading-snug">{person.subject}</p>
	<div class="flex-1"><EmailBody stock={person.stock} heading={person.heading} paragraphs={[person.body]} bullets={person.bullets} cta={person.cta} photo={person.photo} /></div>
</article>
