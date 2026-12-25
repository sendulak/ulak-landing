<script lang="ts">
	interface Props {
		html: string;
	}

	let { html }: Props = $props();

	interface Warning {
		type: 'error' | 'warning';
		message: string;
	}

	const warnings: Warning[] = $derived(analyzeEmail(html));

	function analyzeEmail(content: string): Warning[] {
		const results: Warning[] = [];
		const lower = content.toLowerCase();

		if (!lower.includes('unsubscribe')) {
			results.push({ type: 'error', message: 'Missing unsubscribe link' });
		}

		// Word lists and link counts say little about spam. Links people can't judge are a real problem.
		const links = [...content.matchAll(/<a\s([^>]*)>([\s\S]*?)<\/a>/gi)].map(([, attrs, inner]) => ({
			href: attrs.match(/href\s*=\s*["']?([^"'\s>]+)/i)?.[1] ?? '',
			label: inner
				.replace(/<[^>]*>/g, ' ')
				.replace(/\s+/g, ' ')
				.trim()
		}));
		for (const { href, label } of links) {
			if (/^(click here|here|this link)[.!]?$/i.test(label)) {
				results.push({
					type: 'warning',
					message: `"${label}" doesn't say where the link goes. Name the action instead.`
				});
			}
			const shortener = href.match(/^https?:\/\/(bit\.ly|tinyurl\.com|goo\.gl|t\.co|ow\.ly)\//i);
			if (shortener) {
				results.push({
					type: 'warning',
					message: `Short link (${shortener[1]}) hides where it goes. Use the full address.`
				});
			}
		}

		const brokenVars = content.match(/\{\{[^}]*\}\}/g);
		if (brokenVars && brokenVars.length > 0) {
			results.push({ type: 'warning', message: `Unresolved variables: ${brokenVars.join(', ')}` });
		}

		if (!lower.includes('from') && !lower.includes('sent by')) {
			results.push({ type: 'warning', message: 'Consider adding sender information' });
		}

		return results;
	}
</script>

{#if warnings.length > 0}
	<div class="warnings-panel">
		<h3 class="warnings-title">Content Warnings</h3>
		<ul class="warnings-list">
			{#each warnings as warning, i (i)}
				<li class="warning-item" class:error={warning.type === 'error'}>
					<span class="warning-icon">{warning.type === 'error' ? '!' : '?'}</span>
					<span class="warning-message">{warning.message}</span>
				</li>
			{/each}
		</ul>
	</div>
{:else}
	<div class="warnings-panel clear">
		<span class="clear-icon">OK</span>
		<span class="clear-text">No issues detected</span>
	</div>
{/if}

<style>
	.warnings-panel {
		border: 1px solid var(--color-gray-light);
		border-radius: var(--radius-card);
		padding: var(--spacing-card-padding);
	}

	.warnings-panel.clear {
		display: flex;
		align-items: center;
		gap: 8px;
		background-color: #D1FAE5;
		border-color: #A7F3D0;
	}

	.clear-icon {
		width: 24px;
		height: 24px;
		border-radius: 50%;
		background-color: #065F46;
		color: var(--color-white);
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 10px;
		font-weight: 700;
	}

	.clear-text {
		font-size: var(--font-size-body);
		color: #065F46;
		font-weight: 500;
	}

	.warnings-title {
		font-size: var(--font-size-small-label);
		font-weight: 600;
		color: var(--color-gray-dark);
		text-transform: uppercase;
		letter-spacing: 0.5px;
		margin-bottom: 12px;
	}

	.warnings-list {
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding: 0;
	}

	.warning-item {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 8px 12px;
		border-radius: 6px;
		background-color: #FEF3C7;
		font-size: var(--font-size-body);
		color: #92400E;
	}

	.warning-item.error {
		background-color: #FEE2E2;
		color: #991B1B;
	}

	.warning-icon {
		width: 20px;
		height: 20px;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 11px;
		font-weight: 700;
		flex-shrink: 0;
	}

	.warning-item.error .warning-icon {
		background-color: #991B1B;
		color: var(--color-white);
	}

	.warning-item:not(.error) .warning-icon {
		background-color: #92400E;
		color: var(--color-white);
	}

	.warning-message {
		font-size: var(--font-size-body);
	}
</style>
