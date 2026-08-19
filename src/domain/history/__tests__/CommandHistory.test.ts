import { CommandHistory } from '../CommandHistory';
import { EditorCommand } from '../../operations/editor-commands';
import { BlockId } from '../../ids';

describe('CommandHistory', () => {
  let history: CommandHistory;

  beforeEach(() => {
    history = new CommandHistory({ maxEntries: 3, coalesceWindowMs: 500 });
  });

  const createInsert = (offset: number, text: string): EditorCommand => ({
    type: 'InsertText',
    position: { blockId: 'b1' as BlockId, offset },
    text,
  });

  const createDelete = (offset: number, length: number, text: string): EditorCommand => ({
    type: 'DeleteText',
    position: { blockId: 'b1' as BlockId, offset },
    length,
    direction: 'forward',
    deletedText: text,
  });

  it('pushes and undoes correctly', () => {
    const cmd = createInsert(0, 'A');
    const inv = createDelete(0, 1, 'A');

    history.push(cmd, inv);
    expect(history.canUndo()).toBe(true);
    expect(history.canRedo()).toBe(false);

    const undone = history.undo();
    expect(undone?.command).toEqual(cmd);
    expect(undone?.inverse).toEqual(inv);
    expect(history.canUndo()).toBe(false);
    expect(history.canRedo()).toBe(true);
  });

  it('redoes correctly', () => {
    const cmd = createInsert(0, 'A');
    const inv = createDelete(0, 1, 'A');

    history.push(cmd, inv);
    history.undo();
    
    const redone = history.redo();
    expect(redone?.command).toEqual(cmd);
    expect(history.canUndo()).toBe(true);
    expect(history.canRedo()).toBe(false);
  });

  it('evicts oldest entries when exceeding maxEntries', () => {
    for (let i = 0; i < 5; i++) {
      const cmd = createInsert(i, `A${i}`);
      const inv = createDelete(i, 2, `A${i}`);
      history.push(cmd, inv);
    }

    expect(history.getUndoStackLength()).toBe(3);
  });

  it('clears redo stack on new push', () => {
    const cmd = createInsert(0, 'A');
    const inv = createDelete(0, 1, 'A');

    history.push(cmd, inv);
    history.undo();
    expect(history.canRedo()).toBe(true);

    history.push(createInsert(0, 'B'), createDelete(0, 1, 'B'));
    expect(history.canRedo()).toBe(false);
  });

  it('coalesces adjacent insertions within time window', () => {
    const cmd1 = createInsert(0, 'H');
    const inv1 = createDelete(0, 1, 'H');
    history.push(cmd1, inv1);

    const cmd2 = createInsert(1, 'i');
    const inv2 = createDelete(1, 1, 'i');
    history.push(cmd2, inv2);

    expect(history.getUndoStackLength()).toBe(1); // Coalesced

    const undone = history.undo();
    const c = undone?.command as any;
    expect(c.text).toBe('Hi');
    expect(c.position.offset).toBe(0);
  });

  it('does not coalesce non-adjacent insertions', () => {
    const cmd1 = createInsert(0, 'H');
    const inv1 = createDelete(0, 1, 'H');
    history.push(cmd1, inv1);

    const cmd2 = createInsert(5, 'i');
    const inv2 = createDelete(5, 1, 'i');
    history.push(cmd2, inv2);

    expect(history.getUndoStackLength()).toBe(2); // Not coalesced
  });

  it('clears stack', () => {
    const cmd1 = createInsert(0, 'H');
    const inv1 = createDelete(0, 1, 'H');
    history.push(cmd1, inv1);
    
    history.clear();
    expect(history.canUndo()).toBe(false);
    expect(history.canRedo()).toBe(false);
  });
});
