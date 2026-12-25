<script lang="ts">
	import EmailGeneratorForm from '../../product/components/EmailGeneratorForm.svelte';
	import EmailGeneratorResults from '../../product/components/EmailGeneratorResults.svelte';
	import { generated } from '../../data/demo';

	let { onsave }: { onsave: () => void } = $props();
	let loading = $state(false);
	let ready = $state(false);

	function generate() {
		loading = true;
		setTimeout(() => {
			loading = false;
			ready = true;
		}, 900);
	}
</script>

<div class="step-head"><h3>Create Campaign</h3><p>{ready ? 'A sample draft. Pick a subject line and carry on.' : 'Generate an AI-powered email for your campaign.'}</p></div>
<div class="hide-refine">
	{#if ready}<EmailGeneratorResults result={generated} {onsave} />{:else}<EmailGeneratorForm ongenerate={generate} {loading} />{/if}
</div>
