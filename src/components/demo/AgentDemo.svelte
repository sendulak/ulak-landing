<script lang="ts">
	import { onMount } from 'svelte';
	import { flip } from 'svelte/animate';
	import { fade } from 'svelte/transition';
	import { draftAt, instructions } from '../../data/session';
	import Session from './Session.svelte';

	let step = $state(0);
	let playing = $state(false);
	let mobile = $state(false);
	let still = $state(false);
	let edits: Record<string, string> = $state({});
	let timer: ReturnType<typeof setTimeout> | undefined;

	const draft = $derived(draftAt(step));
	const blocks = $derived.by(() => {
		const text = [
			{ id: 'heading', kind: 'Heading', value: edits.heading ?? draft.heading },
			...draft.paragraphs.map((value, i) => ({ id: `text-${i}`, kind: 'Text', value: edits[`text-${i}`] ?? value }))
		];
		const image = { id: 'image', kind: 'Image', value: '' };
		const button = { id: 'button', kind: 'Button', value: edits.button ?? draft.cta };
		if (!draft.loaded) return [...text, button];
		return draft.photoFirst ? [image, ...text, button] : [...text, image, button];
	});

	function stop() {
		playing = false;
		clearTimeout(timer);
	}

	function go(next: number) {
		stop();
		step = next;
	}

	function advance() {
		timer = setTimeout(() => {
			step += 1;
			if (step < instructions.length) advance();
			else playing = false;
		}, 1500);
	}

	function toggle() {
		if (playing) return stop();
		if (step >= instructions.length) {
			step = 0;
			edits = {};
		}
		playing = true;
		advance();
	}

	onMount(() => {
		still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (still) step = instructions.length;
		else toggle();
		return stop;
	});
</script>

<div>
	<div class="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
		<div class="flex flex-col rounded-xl p-4 shadow-[inset_0_0_0_1px_var(--color-line)]">
			<div class="mb-3 flex items-center justify-between gap-3 pl-3">
				<h3 class="font-semibold">Agent session</h3>
				<button type="button" class="btn btn-quiet px-3 text-sm" onclick={toggle}>{playing ? 'Pause' : step >= instructions.length ? 'Replay' : 'Play'}</button>
			</div>
			<Session {step} onstep={go} />
		</div>

		<div class="grid rounded-xl shadow-[inset_0_0_0_1px_var(--color-line)] md:grid-cols-2">
			<div class="p-5">
				<h3 class="font-semibold">Blocks</h3>
				<p class="mt-1 text-[0.8rem] text-muted">Edit any of them yourself.</p>
				<ul class="mt-4 grid gap-2">
					{#each blocks as block (block.id)}
						<li animate:flip={{ duration: still ? 0 : 300 }} class="rounded-lg bg-surface p-2.5">
							{#if block.kind === 'Image'}
								<p class="text-[0.8rem] font-semibold">Image</p>
								<p class="text-sm text-muted">dark-mode.png</p>
							{:else}
								<label class="block text-[0.8rem] font-semibold">
									{block.kind}
									<textarea
										rows={block.kind === 'Text' ? 3 : 1}
										class="mt-1 block w-full resize-none rounded-md bg-white px-2.5 py-1.5 text-[0.9rem] font-normal leading-snug shadow-[inset_0_0_0_1px_var(--color-line)]"
										value={block.value}
										onfocus={stop}
										oninput={(e) => (edits = { ...edits, [block.id]: e.currentTarget.value })}
									></textarea>
								</label>
							{/if}
						</li>
					{/each}
				</ul>
			</div>

			<div class="flex flex-col border-line bg-surface p-5 max-md:rounded-b-xl max-md:border-t md:rounded-r-xl md:border-l">
				<div class="flex items-center justify-between">
					<h3 class="font-semibold">Live preview</h3>
					<div class="flex gap-1 text-[0.8rem] font-semibold" role="group" aria-label="Preview size">
						{#each [['Desktop', false], ['Mobile', true]] as const as [label, value] (label)}
							<button type="button" class="min-h-9 rounded-md px-2.5 {mobile === value ? 'bg-ink text-white' : 'hover:bg-line'}" aria-pressed={mobile === value} onclick={() => (mobile = value)}>{label}</button>
						{/each}
					</div>
				</div>
				<div class="mx-auto mt-4 flex w-full flex-1 flex-col gap-3 bg-white p-5 shadow-[0_8px_24px_-12px_rgb(0_0_0/0.25)] {mobile ? 'max-w-[13.5rem]' : ''}" data-stock={draft.stock}>
					<p class="text-lg font-bold tracking-[-0.04em]">northwind</p>
					{#each blocks as block (block.id)}
						<div animate:flip={{ duration: still ? 0 : 450 }} in:fade={{ duration: still ? 0 : 200 }}>
							{#if block.kind === 'Image'}
								<img src="/demo/dark-mode.svg" alt="The app in dark mode" width="1200" height="600" class="h-auto w-full rounded-md" />
							{:else if block.kind === 'Heading'}
								<p class="text-xl font-bold leading-tight tracking-[-0.03em]">{block.value}</p>
							{:else if block.kind === 'Text'}
								<p class="text-[0.9rem] leading-snug text-muted">{block.value}</p>
							{:else}
								<span class="inline-block rounded-md px-4 py-2.5 text-[0.9rem] font-semibold text-white transition-colors duration-300" style="background: var(--stock-ink)">{block.value}</span>
							{/if}
						</div>
					{/each}
				</div>
			</div>
		</div>
	</div>
	<p class="mt-3 text-sm text-muted">Interactive demo with sample data.</p>
</div>
