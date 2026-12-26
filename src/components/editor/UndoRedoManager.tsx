import {useCallback, useState} from 'react';
import {
  canRedo,
  canUndo,
  createHistory,
  pushHistory,
  redoHistory,
  replacePresent,
  undoHistory,
  type HistoryState,
} from '../../utils/editorHistory';

export interface UndoRedoController<T> {
  value: T;
  canUndo: boolean;
  canRedo: boolean;
  commit: (next: T | ((prev: T) => T)) => void;
  preview: (next: T | ((prev: T) => T)) => void;
  undo: () => void;
  redo: () => void;
  reset: (initial: T) => void;
}

export function useUndoRedoManager<T>(
  initialValue: T,
  maxDepth = 40,
): UndoRedoController<T> {
  const [history, setHistory] = useState<HistoryState<T>>(() =>
    createHistory(initialValue, maxDepth),
  );

  const commit = useCallback((nextOrUpdater: T | ((prev: T) => T)) => {
    setHistory((prev) => {
      const next =
        typeof nextOrUpdater === 'function'
          ? (nextOrUpdater as (curr: T) => T)(prev.present)
          : nextOrUpdater;
      return pushHistory(prev, next);
    });
  }, []);

  const preview = useCallback((nextOrUpdater: T | ((prev: T) => T)) => {
    setHistory((prev) => {
      const next =
        typeof nextOrUpdater === 'function'
          ? (nextOrUpdater as (curr: T) => T)(prev.present)
          : nextOrUpdater;
      return replacePresent(prev, next);
    });
  }, []);

  const undo = useCallback(() => {
    setHistory((prev) => undoHistory(prev));
  }, []);

  const redo = useCallback(() => {
    setHistory((prev) => redoHistory(prev));
  }, []);

  const reset = useCallback(
    (initial: T) => {
      setHistory(createHistory(initial, maxDepth));
    },
    [maxDepth],
  );

  return {
    value: history.present,
    canUndo: canUndo(history),
    canRedo: canRedo(history),
    commit,
    preview,
    undo,
    redo,
    reset,
  };
}
