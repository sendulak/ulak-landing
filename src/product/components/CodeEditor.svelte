<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { browser } from '$app/environment';

	interface Props {
		value: string;
		variables?: string[];
		onchange?: (value: string) => void;
	}

	let { value, variables = [], onchange }: Props = $props();
	let container: HTMLDivElement | undefined = $state();
	let editorView: import('@codemirror/view').EditorView | undefined;
	let isUpdatingFromProp = false;

	onMount(async () => {
		if (!browser || !container) return;

		const { EditorView, keymap, lineNumbers, highlightActiveLine, drawSelection } = await import(
			'@codemirror/view'
		);
		const { EditorState } = await import('@codemirror/state');
		const { html } = await import('@codemirror/lang-html');
		const { defaultKeymap, history, historyKeymap } = await import('@codemirror/commands');
		const { syntaxHighlighting, defaultHighlightStyle, bracketMatching } = await import(
			'@codemirror/language'
		);
		const {
			autocompletion,
			completionKeymap
		} = await import('@codemirror/autocomplete');

		const variableCompletions = (context: import('@codemirror/autocomplete').CompletionContext) => {
			const word = context.matchBefore(/\{\{?\w*/);
			if (!word) return null;
			return {
				from: word.from,
				options: variables.map((v) => ({
					label: `{{${v}}}`,
					type: 'variable'
				}))
			};
		};

		const updateListener = EditorView.updateListener.of((update) => {
			if (update.docChanged && !isUpdatingFromProp) {
				onchange?.(update.state.doc.toString());
			}
		});

		const theme = EditorView.theme({
			'&': {
				fontSize: '13px',
				fontFamily: 'var(--font-mono, monospace)'
			},
			'.cm-content': {
				fontFamily: 'var(--font-mono, monospace)'
			},
			'.cm-gutters': {
				backgroundColor: 'var(--color-gray-light, #f5f5f5)',
				borderRight: '1px solid var(--color-border, #e5e7eb)',
				color: 'var(--color-gray-medium, #9ca3af)'
			},
			'&.cm-focused': {
				outline: 'none'
			},
			'.cm-scroller': {
				overflow: 'auto'
			}
		});

		editorView = new EditorView({
			parent: container,
			state: EditorState.create({
				doc: value,
				extensions: [
					lineNumbers(),
					highlightActiveLine(),
					drawSelection(),
					bracketMatching(),
					history(),
					html(),
					syntaxHighlighting(defaultHighlightStyle),
					autocompletion({ override: [variableCompletions] }),
					keymap.of([...defaultKeymap, ...historyKeymap, ...completionKeymap]),
					theme,
					updateListener,
					EditorView.lineWrapping
				]
			})
		});
	});

	$effect(() => {
		if (editorView && value !== editorView.state.doc.toString()) {
			isUpdatingFromProp = true;
			editorView.dispatch({
				changes: {
					from: 0,
					to: editorView.state.doc.length,
					insert: value
				}
			});
			isUpdatingFromProp = false;
		}
	});

	onDestroy(() => {
		editorView?.destroy();
	});
</script>

<div class="code-editor" bind:this={container}></div>

<style>
	.code-editor {
		border: 1px solid var(--color-border, #e5e7eb);
		border-radius: var(--radius-card, 8px);
		overflow: hidden;
		min-height: 300px;
	}

	.code-editor :global(.cm-editor) {
		height: 100%;
		min-height: 300px;
	}

	.code-editor :global(.cm-scroller) {
		min-height: 300px;
	}
</style>
