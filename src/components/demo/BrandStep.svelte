<script lang="ts">
	import BrandExtractor from '../../product/components/BrandExtractor.svelte';
	import { sampleBrand } from '../../data/demo';

	let applied = $state(false);
</script>

<div class="step-head"><h3>Brand Profile</h3><p>Try it with {sampleBrand.website}. The demo always returns the same sample brand.</p></div>
<BrandExtractor onapply={() => (applied = true)} />
{#if applied}<p class="step-note" role="status">Applied. Every draft now uses this voice and these colors.</p>{/if}
