import { useState, useEffect, useRef, useCallback } from 'react';
import { AutosaveManager, SaveState, AutosaveManagerOptions } from './autosave-manager';

export function useAutosave<T>(options: AutosaveManagerOptions<T>) {
  const [state, setState] = useState<SaveState>('clean');
  const managerRef = useRef<AutosaveManager<T> | null>(null);

  if (!managerRef.current) {
    managerRef.current = new AutosaveManager<T>(options);
  }

  useEffect(() => {
    const unsubscribe = managerRef.current!.subscribe(setState);
    return () => {
      unsubscribe();
      // Flush any pending changes on unmount
      managerRef.current!.flush();
    };
  }, []);

  const scheduleSave = useCallback((data: T) => {
    managerRef.current!.scheduleSave(data);
  }, []);

  const forceSave = useCallback(() => {
    return managerRef.current!.flush();
  }, []);

  return {
    state,
    scheduleSave,
    forceSave,
  };
}
