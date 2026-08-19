import { AutosaveManager } from '../autosave/autosave-manager';

describe('AutosaveManager', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should debounce saves', async () => {
    const saveFn = jest.fn().mockResolvedValue(undefined);
    const manager = new AutosaveManager({ saveFn, debounceMs: 500 });

    manager.scheduleSave({ data: 1 });
    manager.scheduleSave({ data: 2 });
    manager.scheduleSave({ data: 3 });

    expect(saveFn).not.toHaveBeenCalled();

    jest.advanceTimersByTime(500);

    // Await any pending promises
    await Promise.resolve();

    expect(saveFn).toHaveBeenCalledTimes(1);
    expect(saveFn).toHaveBeenCalledWith({ data: 3 });
  });

  it('should transition states correctly', async () => {
    let resolveSave: () => void;
    const savePromise = new Promise<void>((resolve) => {
      resolveSave = resolve;
    });
    const saveFn = jest.fn().mockReturnValue(savePromise);

    const manager = new AutosaveManager({ saveFn, debounceMs: 500 });
    const states: string[] = [];
    manager.subscribe((state) => states.push(state));

    // Initial state is 'clean'
    expect(states).toEqual(['clean']);

    manager.scheduleSave({ data: 1 });
    expect(states).toEqual(['clean', 'pending']);

    jest.advanceTimersByTime(500);
    expect(states).toEqual(['clean', 'pending', 'saving']);

    resolveSave!();
    await Promise.resolve();
    await Promise.resolve(); // flush promises

    expect(states).toEqual(['clean', 'pending', 'saving', 'saved']);

    // Transitions back to clean after delay
    jest.advanceTimersByTime(2000);
    expect(states).toEqual(['clean', 'pending', 'saving', 'saved', 'clean']);
  });
});
