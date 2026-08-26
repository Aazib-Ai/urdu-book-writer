import { Command } from '../operations';
import { EditorCommand } from '../operations/editor-commands';

export type DomainCommand = EditorCommand | (Command & { type: string });

export interface HistoryEntry {
  command: DomainCommand;
  inverse: DomainCommand;
  timestamp: number;
  description?: string;
  isCoalesced?: boolean;
}

export interface CommandHistoryConfig {
  maxEntries?: number;
  coalesceWindowMs?: number;
}

export class CommandHistory {
  private undoStack: HistoryEntry[] = [];
  private redoStack: HistoryEntry[] = [];
  private maxEntries: number;
  private coalesceWindowMs: number;

  constructor(config?: CommandHistoryConfig) {
    this.maxEntries = config?.maxEntries ?? 200;
    this.coalesceWindowMs = config?.coalesceWindowMs ?? 500;
  }

  public push(command: DomainCommand, inverse: DomainCommand, description?: string): void {
    const timestamp = Date.now();
    const entry: HistoryEntry = { command, inverse, timestamp, description };

    const coalesced = this.tryCoalesce(entry);
    if (!coalesced) {
      this.undoStack.push(entry);
      if (this.undoStack.length > this.maxEntries) {
        this.undoStack.shift(); // Evict oldest
      }
    }

    this.redoStack = []; // Clear redo stack on new action
  }

  public canUndo(): boolean {
    return this.undoStack.length > 0;
  }

  public canRedo(): boolean {
    return this.redoStack.length > 0;
  }

  public undo(): HistoryEntry | null {
    const entry = this.undoStack.pop();
    if (!entry) return null;

    this.redoStack.push(entry);
    return entry;
  }

  public redo(): HistoryEntry | null {
    const entry = this.redoStack.pop();
    if (!entry) return null;

    this.undoStack.push(entry);
    return entry;
  }

  public clear(): void {
    this.undoStack = [];
    this.redoStack = [];
  }

  public getUndoStackLength(): number {
    return this.undoStack.length;
  }

  public getRedoStackLength(): number {
    return this.redoStack.length;
  }

  private tryCoalesce(newEntry: HistoryEntry): boolean {
    if (this.undoStack.length === 0) return false;

    const lastEntry = this.undoStack[this.undoStack.length - 1];
    if (!lastEntry) return false;

    // Time constraint
    if (newEntry.timestamp - lastEntry.timestamp > this.coalesceWindowMs) {
      return false;
    }

    // Only coalesce InsertText for now
    if (newEntry.command.type === 'InsertText' && lastEntry.command.type === 'InsertText') {
      const newCmd = newEntry.command as Extract<EditorCommand, { type: 'InsertText' }>;
      const lastCmd = lastEntry.command as Extract<EditorCommand, { type: 'InsertText' }>;

      const newInv = newEntry.inverse as Extract<EditorCommand, { type: 'DeleteText' }>;
      const lastInv = lastEntry.inverse as Extract<EditorCommand, { type: 'DeleteText' }>;

      // Must be same block
      if (newCmd.position.blockId !== lastCmd.position.blockId) return false;

      // Must be adjacent (new insertion right after the last insertion)
      const lastEndOffset = lastCmd.position.offset + Array.from(lastCmd.text).length;
      if (newCmd.position.offset === lastEndOffset) {
        // Coalesce!
        const coalescedCmd: EditorCommand = {
          type: 'InsertText',
          position: lastCmd.position, // start at the original position
          text: lastCmd.text + newCmd.text,
        };

        const coalescedInv: EditorCommand = {
          type: 'DeleteText',
          position: lastCmd.position,
          length: Array.from(coalescedCmd.text).length,
          direction: 'forward',
          deletedText: coalescedCmd.text,
        };

        lastEntry.command = coalescedCmd;
        lastEntry.inverse = coalescedInv;
        lastEntry.timestamp = newEntry.timestamp;
        lastEntry.isCoalesced = true;
        return true;
      }
    }

    // Could also coalesce contiguous backward deletions
    if (newEntry.command.type === 'DeleteText' && lastEntry.command.type === 'DeleteText') {
      const newCmd = newEntry.command as Extract<EditorCommand, { type: 'DeleteText' }>;
      const lastCmd = lastEntry.command as Extract<EditorCommand, { type: 'DeleteText' }>;

      const newInv = newEntry.inverse as Extract<EditorCommand, { type: 'InsertText' }>;
      const lastInv = lastEntry.inverse as Extract<EditorCommand, { type: 'InsertText' }>;

      if (newCmd.position.blockId !== lastCmd.position.blockId) return false;

      if (newCmd.direction === 'backward' && lastCmd.direction === 'backward') {
        // Must be adjacent: new deletion happens at the resulting position of the last deletion
        const lastResultingOffset = lastCmd.position.offset - lastCmd.length;
        if (
          newCmd.position.offset === lastResultingOffset &&
          newCmd.position.offset >= newCmd.length
        ) {
          const coalescedCmd: EditorCommand = {
            type: 'DeleteText',
            position: lastCmd.position,
            length: lastCmd.length + newCmd.length,
            direction: 'backward',
            deletedText: (newCmd.deletedText || '') + (lastCmd.deletedText || ''),
          };

          const coalescedInv: EditorCommand = {
            type: 'InsertText',
            position: {
              blockId: lastCmd.position.blockId,
              offset: lastCmd.position.offset - coalescedCmd.length,
            },
            text: coalescedCmd.deletedText!,
          };

          lastEntry.command = coalescedCmd;
          lastEntry.inverse = coalescedInv;
          lastEntry.timestamp = newEntry.timestamp;
          lastEntry.isCoalesced = true;
          return true;
        }
      }
    }

    return false;
  }
}
