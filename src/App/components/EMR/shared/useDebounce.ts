/**
 * Shared debounce hooks for the EMR module.
 *
 * Previously copy-pasted into every section hooks.ts and MedicalHistorySection.tsx.
 */
import { useState, useEffect, useRef, useCallback, useMemo } from 'react';

/**
 * Debounces a **callback** function.
 * Used by all AutoSave hooks across EMR sections.
 *
 * @example
 *   const debouncedSave = useDebouncedCallback(async (data) => { ... }, 2000);
 *   useEffect(() => { debouncedSave(sectionData); }, [sectionData]);
 */
export interface DebouncedCallback<T extends (...args: any[]) => any> {
  (...args: Parameters<T>): void;
  cancel: () => void;
}

/**
 * Debounces a **callback** function.
 * Used by all AutoSave hooks across EMR sections.
 *
 * @example
 *   const debouncedSave = useDebouncedCallback(async (data) => { ... }, 2000);
 *   useEffect(() => { debouncedSave(data); }, [data]);
 */
export function useDebouncedCallback<T extends (...args: any[]) => any>(
  callback: T,
  delay: number
): DebouncedCallback<T> {
  const callbackRef = useRef<T>(callback);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Always keep ref in sync with latest callback to avoid stale closures
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  const cancel = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // Clean up timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const debounced = useCallback(
    (...args: Parameters<T>) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        callbackRef.current(...args);
      }, delay);
    },
    [delay]
  );

  return useMemo(() => {
    const fn = debounced as any;
    fn.cancel = cancel;
    return fn as DebouncedCallback<T>;
  }, [debounced, cancel]);
}

/**
 * Debounces a **value**.
 * Used by MedicalHistorySection for the search input.
 *
 * @example
 *   const debouncedQuery = useDebouncedValue(searchValue, 300);
 */
export function useDebouncedValue<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
