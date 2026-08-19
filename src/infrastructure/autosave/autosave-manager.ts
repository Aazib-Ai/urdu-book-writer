export type SaveState =
  | 'clean'
  | 'pending'
  | 'saving'
  | 'saved'
  | 'recoverableError'
  | 'blockedError';

export interface AutosaveManagerOptions<T> {
  saveFn: (data: T) => Promise<void>;
  debounceMs?: number;
  onError?: (error: Error) => void;
}

export class AutosaveManager<T> {
  private timeoutId: ReturnType<typeof setTimeout> | null = null;
  private latestData: T | null = null;
  private isSaving = false;
  private state: SaveState = 'clean';
  private stateListeners: Set<(state: SaveState) => void> = new Set();

  constructor(private options: AutosaveManagerOptions<T>) {}

  private setState(newState: SaveState) {
    if (this.state !== newState) {
      this.state = newState;
      this.stateListeners.forEach((listener) => listener(newState));
    }
  }

  getState(): SaveState {
    return this.state;
  }

  subscribe(listener: (state: SaveState) => void): () => void {
    this.stateListeners.add(listener);
    listener(this.state);
    return () => this.stateListeners.delete(listener);
  }

  scheduleSave(data: T) {
    this.latestData = data;

    if (this.state !== 'saving') {
      this.setState('pending');
    }

    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }

    this.timeoutId = setTimeout(() => this.flush(), this.options.debounceMs ?? 500);
  }

  async flush(): Promise<void> {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }

    if (this.isSaving || !this.latestData) {
      return;
    }

    this.isSaving = true;
    this.setState('saving');
    const dataToSave = this.latestData;
    this.latestData = null; // Clear so subsequent changes can be tracked

    try {
      await this.options.saveFn(dataToSave);
      this.setState('saved');
      // Transition back to clean after a delay if no pending changes
      setTimeout(() => {
        if (this.state === 'saved') {
          this.setState('clean');
        }
      }, 2000);
    } catch (error) {
      this.setState('recoverableError');
      if (this.options.onError) {
        this.options.onError(error as Error);
      }
    } finally {
      this.isSaving = false;
      if (this.latestData) {
        // More data came in while saving
        this.scheduleSave(this.latestData);
      }
    }
  }
}
