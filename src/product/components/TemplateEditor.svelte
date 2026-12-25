<script lang="ts">
	import { browser } from '$app/environment';
	import type { Block, BlockType, GlobalStyles } from '$lib/types/blocks.js';
	import { createBlockId, createDefaultGlobalStyles } from '$lib/types/blocks.js';
	import { blocksToHtml } from '$lib/utils/blocksToHtml.js';
	import { htmlToBlocks } from '$lib/utils/htmlToBlocks.js';
	import { htmlToPlainText } from '$lib/utils/htmlToPlainText.js';
	import { UndoManager } from '$lib/utils/undoManager.js';
	import BlockEditor from './BlockEditor.svelte';
	import BlockPalette from './BlockPalette.svelte';
	import BlockPropertyPanel from './BlockPropertyPanel.svelte';
	import GlobalStylesPanel from './GlobalStylesPanel.svelte';
	import CodeEditor from './CodeEditor.svelte';
	import LivePreview from './LivePreview.svelte';

	type EditorMode = 'visual' | 'code';
	type PreviewMode = 'desktop' | 'mobile' | 'dark' | 'text' | 'inbox';

	interface Props {
		html: string;
		blocks?: Block[] | null;
		globalStyles?: GlobalStyles;
		subject?: string;
		fromName?: string;
		variables?: string[];
		templateId?: string;
		onchange?: (data: { html: string; plainText: string; blocks: Block[] | null }) => void;
	}

	let {
		html: initialHtml,
		blocks: initialBlocks = null,
		globalStyles: initialGlobalStyles,
		subject = '',
		fromName = '',
		variables = [],
		templateId = '',
		onchange
	}: Props = $props();

	let mode: EditorMode = $state(initialBlocks ? 'visual' : 'code');
	let previewMode: PreviewMode = $state('desktop');
	let currentHtml = $state(initialHtml);
	let currentBlocks: Block[] = $state(initialBlocks ?? []);
	let globalStyles: GlobalStyles = $state(initialGlobalStyles ?? createDefaultGlobalStyles());
	let selectedBlockId: string | null = $state(null);
	let showGlobalStyles = $state(false);
	let showCode = $state(mode === 'code');
	let parseWarning = $state('');

	let canUndo = $state(false);
	let canRedo = $state(false);
	const undoManager: UndoManager<Block[]> = new UndoManager<Block[]>(50, 500, () => {
		canUndo = undoManager.canUndo;
		canRedo = undoManager.canRedo;
	});
	if (currentBlocks.length) undoManager.push(currentBlocks);

	const previewModes: { value: PreviewMode; label: string }[] = [
		{ value: 'desktop', label: 'Desktop' },
		{ value: 'mobile', label: 'Mobile' },
		{ value: 'dark', label: 'Dark' },
		{ value: 'text', label: 'Text' },
		{ value: 'inbox', label: 'Inbox' }
	];

	function getDefaultBlockProps(type: BlockType): Block {
		const id = createBlockId();
		switch (type) {
			case 'text':
				return { id, type, props: { content: '', alignment: 'left', fontSize: 14, color: '#374151', lineHeight: 1.5 } };
			case 'image':
				return { id, type, props: { src: '', alt: '', width: 'auto', alignment: 'center', linkUrl: '' } };
			case 'button':
				return { id, type, props: { text: 'Click here', url: '#', bgColor: '#000000', textColor: '#ffffff', borderRadius: 4, alignment: 'center', paddingX: 24, paddingY: 12 } };
			case 'divider':
				return { id, type, props: { color: '#e5e7eb', thickness: 1, widthPercent: 100, marginY: 16 } };
			case 'spacer':
				return { id, type, props: { height: 24 } };
			case 'columns':
				return { id, type, props: { columns: [{ width: '50%', blocks: [] }, { width: '50%', blocks: [] }] } };
			case 'header':
				return { id, type, props: { logoUrl: '', logoWidth: 120, companyName: '', tagline: '', bgColor: '#f5f5f5' } };
			case 'footer':
				return { id, type, props: { companyAddress: '', copyrightText: '', socialLinks: [], unsubscribeText: 'Unsubscribe' } };
			case 'rawHtml':
				return { id, type, props: { html: '' } };
		}
	}

	function toPlain<T>(value: T): T {
		return JSON.parse(JSON.stringify(value));
	}

	function handleBlocksChange(blocks: Block[]) {
		const plain = toPlain(blocks);
		currentBlocks = plain;
		undoManager.push(plain);
		currentHtml = blocksToHtml(plain, globalStyles);
		emitChange();
	}

	function handleCodeChange(html: string) {
		currentHtml = html;
		emitChange();
	}

	function handleGlobalStylesChange(styles: GlobalStyles) {
		globalStyles = styles;
		if (mode === 'visual') {
			currentHtml = blocksToHtml(currentBlocks, globalStyles);
			emitChange();
		}
	}

	function handleAddBlock(type: BlockType) {
		const newBlock = getDefaultBlockProps(type);
		const newBlocks = [...currentBlocks, newBlock];
		handleBlocksChange(newBlocks);
		selectedBlockId = newBlock.id;
	}

	function handleDropBlock(type: string, index: number) {
		const newBlock = getDefaultBlockProps(type as BlockType);
		const newBlocks = [...currentBlocks];
		newBlocks.splice(index, 0, newBlock);
		handleBlocksChange(newBlocks);
		selectedBlockId = newBlock.id;
	}

	function handleBlockPropertyChange(updated: Block) {
		const index = currentBlocks.findIndex((b) => b.id === updated.id);
		if (index === -1) return;
		const newBlocks = [...currentBlocks];
		newBlocks[index] = updated;
		handleBlocksChange(newBlocks);
	}

	function handleDuplicate() {
		if (!selectedBlockId) return;
		const index = currentBlocks.findIndex((b) => b.id === selectedBlockId);
		if (index === -1) return;
		const clone = { ...toPlain(currentBlocks[index]), id: createBlockId() };
		const newBlocks = [...currentBlocks];
		newBlocks.splice(index + 1, 0, clone);
		handleBlocksChange(newBlocks);
		selectedBlockId = clone.id;
	}

	function handleDelete() {
		if (!selectedBlockId) return;
		const newBlocks = currentBlocks.filter((b) => b.id !== selectedBlockId);
		selectedBlockId = null;
		handleBlocksChange(newBlocks);
	}

	function handleMoveUp() {
		if (!selectedBlockId) return;
		const index = currentBlocks.findIndex((b) => b.id === selectedBlockId);
		if (index <= 0) return;
		const newBlocks = [...currentBlocks];
		[newBlocks[index - 1], newBlocks[index]] = [newBlocks[index], newBlocks[index - 1]];
		handleBlocksChange(newBlocks);
	}

	function handleMoveDown() {
		if (!selectedBlockId) return;
		const index = currentBlocks.findIndex((b) => b.id === selectedBlockId);
		if (index === -1 || index >= currentBlocks.length - 1) return;
		const newBlocks = [...currentBlocks];
		[newBlocks[index], newBlocks[index + 1]] = [newBlocks[index + 1], newBlocks[index]];
		handleBlocksChange(newBlocks);
	}

	function handleUndo() {
		const state = undoManager.undo();
		if (state) {
			currentBlocks = state;
			currentHtml = blocksToHtml(state, globalStyles);
			emitChange();
		}
	}

	function handleRedo() {
		const state = undoManager.redo();
		if (state) {
			currentBlocks = state;
			currentHtml = blocksToHtml(state, globalStyles);
			emitChange();
		}
	}

	function switchMode(newMode: EditorMode) {
		if (newMode === mode) return;
		parseWarning = '';

		if (newMode === 'code') {
			currentHtml = blocksToHtml(currentBlocks, globalStyles);
		} else {
			if (currentHtml.trim()) {
				if (!browser) return;
				const result = htmlToBlocks(currentHtml);
				if (result.blocks.length === 0) {
					parseWarning = 'This template cannot be edited visually. Use code mode.';
					return;
				}
				if (result.warnings.length) {
					parseWarning = `Some elements were simplified: ${result.warnings.join(', ')}`;
				}
				currentBlocks = result.blocks;
			} else {
				currentBlocks = [];
			}
			undoManager.clear();
			if (currentBlocks.length) undoManager.push(currentBlocks);
		}

		selectedBlockId = null;
		showCode = newMode === 'code';
		mode = newMode;
	}

	function emitChange() {
		onchange?.({
			html: currentHtml,
			plainText: htmlToPlainText(currentHtml),
			blocks: mode === 'visual' ? currentBlocks : null
		});
	}

	function handleKeydown(e: KeyboardEvent) {
		if (mode !== 'visual') return;
		if ((e.metaKey || e.ctrlKey) && e.key === 'z') {
			e.preventDefault();
			if (e.shiftKey) handleRedo();
			else handleUndo();
		}
	}

	function getSelectedBlock(): Block | null {
		if (!selectedBlockId) return null;
		return currentBlocks.find((b) => b.id === selectedBlockId) ?? null;
	}

	function getSelectedIndex(): number {
		if (!selectedBlockId) return -1;
		return currentBlocks.findIndex((b) => b.id === selectedBlockId);
	}
</script>

<svelte:window onkeydown={handleKeydown} />

<div class="template-editor">
	<div class="unified-toolbar">
		<div class="toolbar-left">
			{#if mode === 'visual'}
				<div class="toolbar-actions">
					<button type="button" class="toolbar-btn" onclick={handleUndo} disabled={!canUndo}>Undo</button>
					<button type="button" class="toolbar-btn" onclick={handleRedo} disabled={!canRedo}>Redo</button>
					<button type="button" class="toolbar-btn" class:active={showGlobalStyles} onclick={() => (showGlobalStyles = !showGlobalStyles)}>Styles</button>
				</div>
			{:else}
				<div class="preview-tabs">
					{#each previewModes as pm (pm.value)}
						<button
							type="button"
							class="preview-tab"
							class:active={previewMode === pm.value}
							onclick={() => { previewMode = pm.value; showCode = false; }}
						>{pm.label}</button>
					{/each}
				</div>
			{/if}
		</div>

		<div class="toolbar-right">
			{#if mode === 'code'}
				<button
					type="button"
					class="toolbar-btn"
					class:active={showCode}
					onclick={() => (showCode = !showCode)}
				>
					{showCode ? 'Preview' : 'Edit HTML'}
				</button>
			{/if}
			<div class="mode-toggle">
				<button
					type="button"
					class="mode-btn"
					class:active={mode === 'visual'}
					onclick={() => switchMode('visual')}
				>Visual</button>
				<button
					type="button"
					class="mode-btn"
					class:active={mode === 'code'}
					onclick={() => switchMode('code')}
				>Code</button>
			</div>
		</div>
	</div>

	{#if parseWarning}
		<div class="parse-warning">{parseWarning}</div>
	{/if}

	{#if mode === 'visual'}
		<div class="visual-layout">
			<div class="palette-col">
				<BlockPalette onadd={handleAddBlock} />
				{#if showGlobalStyles}
					<GlobalStylesPanel styles={globalStyles} onchange={handleGlobalStylesChange} />
				{/if}
			</div>

			<div class="canvas-col">
				<BlockEditor
					blocks={currentBlocks}
					{selectedBlockId}
					onchange={handleBlocksChange}
					onselect={(id) => (selectedBlockId = id)}
					ondrop={handleDropBlock}
				/>
			</div>

			{#if getSelectedBlock()}
				<div class="panel-col">
					<BlockPropertyPanel
						block={getSelectedBlock()}
						onchange={handleBlockPropertyChange}
						onduplicate={handleDuplicate}
						ondelete={handleDelete}
						onmoveup={handleMoveUp}
						onmovedown={handleMoveDown}
						canMoveUp={getSelectedIndex() > 0}
						canMoveDown={getSelectedIndex() < currentBlocks.length - 1}
					/>
				</div>
			{/if}
		</div>
	{:else if showCode}
		<div class="code-editor-area">
			<CodeEditor value={currentHtml} {variables} onchange={handleCodeChange} />
		</div>
	{/if}

	{#if !showCode}
		<LivePreview
			html={currentHtml}
			{subject}
			{fromName}
			{templateId}
			viewMode={previewMode}
			showToolbar={false}
		/>
	{/if}
</div>

<style>
	.template-editor {
		display: flex;
		flex-direction: column;
		gap: 0;
	}

	.unified-toolbar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		padding: 8px 12px;
		background-color: var(--color-gray-light);
		border-radius: var(--radius-section) var(--radius-section) 0 0;
		flex-wrap: wrap;
	}

	.toolbar-left {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.toolbar-right {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.mode-toggle {
		display: flex;
		gap: 2px;
		background-color: rgba(0, 0, 0, 0.06);
		border-radius: 6px;
		padding: 3px;
	}

	.mode-btn {
		padding: 5px 14px;
		border: none;
		border-radius: 4px;
		background: transparent;
		font-family: var(--font-family);
		font-size: var(--font-size-small-label);
		font-weight: 600;
		color: var(--color-gray-medium);
		cursor: pointer;
		transition: all var(--transition-fast) ease;
	}

	.mode-btn.active {
		background-color: var(--color-white);
		color: var(--color-black);
		box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
	}

	.toolbar-actions {
		display: flex;
		gap: 4px;
	}

	.toolbar-btn {
		padding: 5px 10px;
		border: 1px solid rgba(0, 0, 0, 0.08);
		border-radius: 4px;
		background: var(--color-white);
		font-family: var(--font-family);
		font-size: 11px;
		font-weight: 600;
		color: var(--color-gray-dark);
		cursor: pointer;
		transition: all var(--transition-fast) ease;
	}

	.toolbar-btn:hover {
		background-color: var(--color-white);
		border-color: rgba(0, 0, 0, 0.15);
	}

	.toolbar-btn:disabled {
		opacity: 0.35;
		cursor: default;
	}

	.toolbar-btn.active {
		background: var(--color-black);
		color: var(--color-white);
		border-color: var(--color-black);
	}

	.preview-tabs {
		display: flex;
		gap: 2px;
		background-color: rgba(0, 0, 0, 0.06);
		border-radius: 6px;
		padding: 3px;
	}

	.preview-tab {
		padding: 5px 10px;
		border: none;
		border-radius: 4px;
		background: transparent;
		font-family: var(--font-family);
		font-size: 11px;
		font-weight: 600;
		color: var(--color-gray-medium);
		cursor: pointer;
		transition: all var(--transition-fast) ease;
	}

	.preview-tab.active {
		background-color: var(--color-white);
		color: var(--color-black);
		box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
	}

	.parse-warning {
		padding: 8px 12px;
		background: var(--color-gray-light);
		border-bottom: 1px solid var(--color-gray-medium);
		font-size: 13px;
		color: var(--color-gray-dark);
	}

	.visual-layout {
		display: flex;
		gap: 12px;
		align-items: flex-start;
		padding: 12px;
		border-left: 1px solid var(--color-gray-light);
		border-right: 1px solid var(--color-gray-light);
	}

	.palette-col {
		display: flex;
		flex-direction: column;
		gap: 12px;
		flex-shrink: 0;
	}

	.canvas-col {
		flex: 1;
		min-width: 0;
	}

	.panel-col {
		flex-shrink: 0;
	}

	.code-editor-area {
		border-left: 1px solid var(--color-gray-light);
		border-right: 1px solid var(--color-gray-light);
	}

	.code-editor-area :global(.code-editor) {
		border: none;
		border-radius: 0;
	}

	@media (max-width: 1024px) {
		.visual-layout {
			flex-wrap: wrap;
		}

		.palette-col {
			width: 100%;
			flex-direction: row;
			overflow-x: auto;
		}

		.unified-toolbar {
			flex-direction: column;
			align-items: flex-start;
		}
	}
</style>
