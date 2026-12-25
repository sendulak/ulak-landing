<script lang="ts">
	interface Props {
		variant?: 'primary' | 'secondary';
		disabled?: boolean;
		onclick?: () => void;
		children?: import('svelte').Snippet;
	}

	let { variant = 'primary', disabled = false, onclick, children }: Props = $props();
</script>

<button class="btn btn-{variant}" {disabled} {onclick}>
	{@render children?.()}
</button>

<style>
	.btn {
		padding: 10px 20px;
		border: none;
		border-radius: var(--radius-button);
		cursor: pointer;
		font-family: var(--font-family);
		font-size: var(--font-size-body);
		font-weight: 600;
		transition:
			opacity var(--transition-fast) ease,
			transform var(--transition-fast) var(--ease-out);
	}

	.btn:hover:not(:disabled) {
		opacity: 0.85;
	}

	.btn:active:not(:disabled) {
		transform: scale(0.97);
	}

	.btn:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	.btn-primary {
		background-color: var(--color-black);
		color: var(--color-white);
	}

	.btn-secondary {
		background-color: var(--color-gray-medium);
		color: var(--color-white);
	}
</style>
