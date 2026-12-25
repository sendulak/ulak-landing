export class UndoManager<T> {
	private undoStack: T[] = [];
	private redoStack: T[] = [];
	private maxSteps: number;
	private debounceMs: number;
	private debounceTimer: ReturnType<typeof setTimeout> | null = null;
	private lastPushTime = 0;
	private pending: { state: T } | null = null;

	constructor(maxSteps = 50, debounceMs = 500, private onchange?: () => void) {
		this.maxSteps = maxSteps;
		this.debounceMs = debounceMs;
	}

	push(state: T): void {
		const now = Date.now();
		const elapsed = now - this.lastPushTime;

		if (elapsed < this.debounceMs && this.undoStack.length > 0) {
			if (this.debounceTimer) clearTimeout(this.debounceTimer);
			this.pending = { state };
			this.debounceTimer = setTimeout(() => this.commitPending(), this.debounceMs);
			return;
		}

		this.flush();
		this.commitState(state);
	}

	/** An edit still waiting to be recorded becomes a step first, so undo cannot be overwritten by it. */
	private commitPending(): void {
		const waiting = this.pending;
		this.flush();
		if (waiting) this.commitState(waiting.state);
	}

	private commitState(state: T): void {
		const plain = JSON.parse(JSON.stringify(state));
		this.undoStack.push(plain);
		this.redoStack = [];
		this.lastPushTime = Date.now();

		if (this.undoStack.length > this.maxSteps) {
			this.undoStack.shift();
		}
		this.onchange?.();
	}

	undo(): T | undefined {
		this.commitPending();
		if (this.undoStack.length <= 1) return undefined;

		const current = this.undoStack.pop()!;
		this.redoStack.push(current);
		this.onchange?.();

		return structuredClone(this.undoStack[this.undoStack.length - 1]);
	}

	redo(): T | undefined {
		this.commitPending();
		if (this.redoStack.length === 0) return undefined;

		const state = this.redoStack.pop()!;
		this.undoStack.push(state);
		this.onchange?.();

		return structuredClone(state);
	}

	get canUndo(): boolean {
		return this.undoStack.length > 1;
	}

	get canRedo(): boolean {
		return this.redoStack.length > 0;
	}

	/** Forgets an edit that is still waiting. */
	flush(): void {
		this.pending = null;
		if (this.debounceTimer) {
			clearTimeout(this.debounceTimer);
			this.debounceTimer = null;
		}
	}

	clear(): void {
		this.undoStack = [];
		this.redoStack = [];
		this.flush();
		this.onchange?.();
	}
}
