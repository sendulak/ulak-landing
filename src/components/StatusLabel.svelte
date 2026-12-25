<script lang="ts">
	import { isSoon, type Promised } from '../data/features';

	interface Props {
		of: Promised;
		/** Names the feature, for places where the text beside the label does not. */
		name?: string;
		class?: string;
	}

	let { of, name = '', class: extra = '' }: Props = $props();
</script>

{#if isSoon(of)}<span class="inline-flex items-center gap-1.5 whitespace-nowrap {extra}">{name}<span class="rounded border border-line bg-surface px-1.5 py-0.5 align-middle text-xs font-semibold leading-none tracking-normal text-muted">Soon</span></span>{/if}
