/**
 * Shared debounce hooks for the EMR module.
 *
 * Previously copy-pasted into every section hooks.ts and MedicalHistorySection.tsx.
 */
import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Debounces a **callback** function.
 * Used by all AutoSave hooks across EMR sections.
 *
 * @example
 *   const debouncedSave = useDebouncedCallback(async (data) => { ... }, 2000);
 *   useEffect(() => { debouncedSave(sectionData); }, [sectionData]);
 */
export function useDebouncedCallback<T extends (...args: any[]) => any>(
  callback: T,
  delay: number
): (...args: Parameters<T>) => void {
  const callbackRef = useRef<T>(callback);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Always keep ref in sync with latest callback to avoid stale closures
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  return useCallback(
    (...args: Parameters<T>) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        callbackRef.current(...args);
      }, delay);
    },
    [delay]
  );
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
