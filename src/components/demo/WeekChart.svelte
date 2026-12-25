<script lang="ts">
	import { week } from '../../data/demo';

	const W = 300;
	const H = 230;
	const left = 30;
	const right = 292;
	const top = 12;
	const bottom = 198;
	const max = 60;
	const x = (i: number) => left + ((right - left) * i) / (week.days.length - 1);
	const y = (v: number) => bottom - ((bottom - top) * v) / max;
	const line = (values: number[]) => values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('');

	let active = $state(week.days.length - 1);
	const series = [
		{ label: 'Opened', values: week.opens, color: 'var(--color-blue)' },
		{ label: 'Clicked', values: week.clicks, color: 'var(--color-moss-ink)' }
	];
</script>

<div class="chart-key">
	{#each series as s (s.label)}<span><i style="background: {s.color}"></i>{s.label} <strong>{s.values[active]}%</strong></span>{/each}
	<span class="chart-day">{week.days[active]}</span>
</div>
<svg viewBox="0 0 {W} {H}" class="chart" role="img" aria-label="Over the week, opens rose from {week.opens[0]} to {week.opens[6]} percent and clicks from {week.clicks[0]} to {week.clicks[6]} percent.">
	{#each [0, 20, 40, 60] as tick (tick)}
		<line x1={left} x2={right} y1={y(tick)} y2={y(tick)} stroke="var(--color-line)" />
		<text x={left - 6} y={y(tick) + 4} text-anchor="end">{tick}</text>
	{/each}
	<line x1={x(active)} x2={x(active)} y1={top} y2={bottom} stroke="var(--color-muted)" stroke-dasharray="2 3" />
	{#each series as s (s.label)}
		<path d={line(s.values)} fill="none" stroke={s.color} stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />
		<circle cx={x(active)} cy={y(s.values[active])} r="4.5" fill={s.color} stroke="white" stroke-width="2" />
	{/each}
	{#each week.days as day, i (day)}
		<text x={x(i)} y={H - 10} text-anchor="middle">{day}</text>
		<rect x={x(i) - 21} y="0" width="42" height={H} fill="transparent" role="presentation" onpointerenter={() => (active = i)} />
	{/each}
</svg>
