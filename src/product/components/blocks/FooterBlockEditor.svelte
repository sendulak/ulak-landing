<script lang="ts">
	import type { FooterBlock, SocialLink } from '$lib/types/blocks.js';

	interface Props {
		block: FooterBlock;
		onchange: (block: FooterBlock) => void;
		mode?: 'canvas' | 'panel';
	}

	let { block, onchange, mode = 'canvas' }: Props = $props();

	const platforms: SocialLink['platform'][] = [
		'twitter',
		'linkedin',
		'instagram',
		'facebook',
		'website'
	];

	function updateProp<K extends keyof FooterBlock['props']>(
		key: K,
		value: FooterBlock['props'][K]
	) {
		onchange({ ...block, props: { ...block.props, [key]: value } });
	}

	function addSocialLink() {
		const available = platforms.find(
			(p) => !block.props.socialLinks.some((l) => l.platform === p)
		);
		if (!available) return;
		updateProp('socialLinks', [...block.props.socialLinks, { platform: available, url: '' }]);
	}

	function removeSocialLink(index: number) {
		updateProp(
			'socialLinks',
			block.props.socialLinks.filter((_, i) => i !== index)
		);
	}

	function updateSocialLink(index: number, field: 'platform' | 'url', value: string) {
		const updated = [...block.props.socialLinks];
		updated[index] = { ...updated[index], [field]: value } as SocialLink;
		updateProp('socialLinks', updated);
	}
</script>

{#if mode === 'canvas'}
	<div class="footer-canvas">
		<div class="footer-address">{block.props.companyAddress || 'Company Address'}</div>
		{#if block.props.socialLinks.length}
			<div class="footer-social">
				{#each block.props.socialLinks as link (link.platform)}
					<span class="social-badge">{link.platform}</span>
				{/each}
			</div>
		{/if}
		<div class="footer-copyright">{block.props.copyrightText || 'Copyright'}</div>
		<div class="footer-unsub">{block.props.unsubscribeText || 'Unsubscribe'}</div>
	</div>
{:else}
	<div class="footer-panel">
		<label class="field-label">Company Address</label>
		<textarea
			class="field-textarea"
			rows="2"
			value={block.props.companyAddress}
			oninput={(e) => updateProp('companyAddress', e.currentTarget.value)}
		></textarea>

		<label class="field-label">Copyright Text</label>
		<input
			type="text"
			class="field-input"
			value={block.props.copyrightText}
			oninput={(e) => updateProp('copyrightText', e.currentTarget.value)}
		/>

		<label class="field-label">Unsubscribe Text</label>
		<input
			type="text"
			class="field-input"
			value={block.props.unsubscribeText}
			oninput={(e) => updateProp('unsubscribeText', e.currentTarget.value)}
		/>

		<div class="social-header">
			<label class="field-label">Social Links</label>
			<button
				type="button"
				class="add-btn"
				onclick={addSocialLink}
				disabled={block.props.socialLinks.length >= platforms.length}
			>
				+ Add
			</button>
		</div>
		{#each block.props.socialLinks as link, i (i)}
			<div class="social-row">
				<select
					class="field-select"
					value={link.platform}
					onchange={(e) => updateSocialLink(i, 'platform', e.currentTarget.value)}
				>
					{#each platforms as p (p)}
						<option value={p}>{p}</option>
					{/each}
				</select>
				<input
					type="url"
					class="field-input"
					placeholder="URL"
					value={link.url}
					oninput={(e) => updateSocialLink(i, 'url', e.currentTarget.value)}
				/>
				<button type="button" class="remove-btn" onclick={() => removeSocialLink(i)}>x</button>
			</div>
		{/each}
	</div>
{/if}

<style>
	.footer-canvas {
		padding: 16px;
		text-align: center;
		font-size: 12px;
		color: var(--color-gray-medium);
		background: var(--color-gray-light);
		border-radius: 4px;
	}

	.footer-address {
		margin-bottom: 6px;
	}

	.footer-social {
		display: flex;
		gap: 8px;
		justify-content: center;
		margin-bottom: 6px;
	}

	.social-badge {
		font-size: 11px;
		padding: 2px 8px;
		background: var(--color-white);
		border-radius: 4px;
		text-transform: capitalize;
	}

	.footer-copyright {
		margin-bottom: 4px;
	}

	.footer-unsub {
		text-decoration: underline;
		cursor: default;
	}

	.footer-panel {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.field-label {
		font-size: 12px;
		font-weight: 600;
		text-transform: uppercase;
		color: var(--color-gray-medium);
	}

	.field-input,
	.field-select {
		width: 100%;
		padding: 6px 8px;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-small);
		font-family: var(--font-family);
		font-size: 13px;
	}

	.field-input:focus,
	.field-select:focus {
		outline: none;
		border-color: var(--color-black);
	}

	.field-textarea {
		width: 100%;
		padding: 8px;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-small);
		font-family: var(--font-family);
		font-size: 13px;
		resize: vertical;
	}

	.field-textarea:focus {
		outline: none;
		border-color: var(--color-black);
	}

	.social-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.social-row {
		display: flex;
		gap: 8px;
		align-items: center;
	}

	.social-row .field-select {
		width: 120px;
	}

	.social-row .field-input {
		flex: 1;
	}

	.add-btn {
		padding: 4px 10px;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-small);
		background: var(--color-white);
		font-size: 12px;
		cursor: pointer;
	}

	.add-btn:disabled {
		opacity: 0.4;
		cursor: default;
	}

	.remove-btn {
		padding: 4px 8px;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-small);
		background: var(--color-white);
		font-size: 12px;
		cursor: pointer;
		color: var(--color-gray-medium);
	}

	.remove-btn:hover {
		color: #991b1b;
		border-color: #991b1b;
	}
</style>
