<script lang="ts">
	import { instructions } from '../../data/session';

	interface Props {
		step: number;
		onstep: (step: number) => void;
	}

	let { step, onstep }: Props = $props();
</script>

<ol class="grid gap-1.5">
	{#each instructions as item, i (item.ask)}
		{@const done = i < step}
		<li>
			<button
				type="button"
				class="flex min-h-11 w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors duration-150 hover:bg-surface {i === step - 1 ? 'bg-surface' : ''}"
				aria-pressed={done}
				onclick={() => onstep(done && i === step - 1 ? i : i + 1)}
			>
				<span class="mt-0.5 grid size-5 shrink-0 place-items-center rounded {done ? 'bg-ink text-white' : 'shadow-[inset_0_0_0_1.5px_var(--color-muted)]'}">
					{#if done}<svg viewBox="0 0 24 24" class="size-3.5" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>{/if}
				</span>
				<span class="min-w-0">
					<span class="block text-[0.925rem] font-semibold leading-snug text-ink">{item.ask}</span>
					<span class="block text-[0.8rem] {done ? 'text-good' : 'text-muted'}">{done ? item.done : 'Not run yet'}</span>
				</span>
			</button>
		</li>
	{/each}
</ol>
