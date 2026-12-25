<script lang="ts">
	import { audiences, brief, week } from '../../data/demo';
	import { recipients } from '../../data/recipients';
	import { draftAt } from '../../data/session';
	import StatusLabel from '../StatusLabel.svelte';
	import EmailBody from './EmailBody.svelte';
	import EmailCard from './EmailCard.svelte';
	import Session from './Session.svelte';
	import WeekChart from './WeekChart.svelte';

	interface Props {
		name: string;
		audience: (typeof audiences)[number];
	}

	let { name = $bindable(), audience = $bindable() }: Props = $props();
	let goal = $state(brief);
	let step = $state(4);
	let first = $state(0);

	const draft = $derived(draftAt(step));
	const count = $derived(audience.count.toLocaleString('en-US'));
	const shown = $derived([0, 1, 2].map((i) => recipients[(first + i) % recipients.length]));
	const last = week.days.length - 1;
	const move = (by: number) => (first = (first + by + recipients.length) % recipients.length);
</script>

<dl class="desk-stats">
	<div><dt>Recipients</dt><dd>{count}</dd></div>
	<div><dt>Different emails</dt><dd>{count}</dd></div>
	<div><dt>Open rate, last campaign</dt><dd>{week.opens[last]}%</dd></div>
	<div><dt>Click rate, last campaign</dt><dd>{week.clicks[last]}%</dd></div>
</dl>

<div class="desk-row">
	<section class="desk-panel">
		<h3>Campaign</h3>
		<label class="desk-field">Name<input type="text" bind:value={name} /></label>
		<label class="desk-field">Goal<textarea rows="4" bind:value={goal}></textarea></label>
		<label class="desk-field">
			<span>Audience <StatusLabel of="segments" /></span>
			<select value={audience.label} onchange={(e) => (audience = audiences.find((a) => a.label === e.currentTarget.value) ?? audiences[0])}>
				{#each audiences as option (option.label)}<option value={option.label}>{option.label} ({option.count.toLocaleString('en-US')})</option>{/each}
			</select>
		</label>
	</section>
	<section class="desk-panel">
		<h3>Agent session <StatusLabel of="agent" /></h3>
		<Session {step} onstep={(next) => (step = next)} />
	</section>
	<section class="desk-panel tinted">
		<h3>Base email</h3>
		<div class="desk-email"><EmailBody stock={draft.stock} heading={draft.heading} paragraphs={draft.paragraphs} cta={draft.cta} photo={draft.loaded} photoFirst={draft.photoFirst} /></div>
	</section>
</div>

<div class="desk-row wide">
	<section class="desk-panel">
		<div class="desk-head">
			<h3>Personal versions <StatusLabel of="personal" /></h3>
			<div class="desk-pager">
				<button type="button" aria-label="Previous person" onclick={() => move(-1)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg></button>
				<button type="button" aria-label="Next person" onclick={() => move(1)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg></button>
			</div>
		</div>
		<div class="desk-people" aria-live="polite">
			{#each shown as person (person.name)}<EmailCard {person} />{/each}
		</div>
	</section>
	<section class="desk-panel">
		<h3>Last campaign, by day</h3>
		<WeekChart />
	</section>
</div>
