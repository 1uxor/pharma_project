import { useState, useCallback, useRef, useEffect } from 'react';
import type { Medicine } from '../types';
import { useApp } from '../context/AppContext';

interface UseMedicineSearchResult {
  query: string;
  setQuery: (q: string) => void;
  results: Medicine[];
  isLoading: boolean;
  error: string | null;
  clear: () => void;
}

const SEARCH_DEBOUNCE = 400;

export function useMedicineSearch(): UseMedicineSearchResult {
  const { medicineService } = useApp();
  const [query, setQueryState] = useState('');
  const [results, setResults] = useState<Medicine[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const performSearch = useCallback(
    async (q: string) => {
      setIsLoading(true);
      setError(null);
      try {
        const found = await medicineService.searchMedicines(q);
        setResults(found);
      } catch {
        setError('Medicine search failed.');
      } finally {
        setIsLoading(false);
      }
    },
    [medicineService]
  );

  // Load all medicines on mount (for initial display)
  useEffect(() => {
    performSearch('');
  }, [performSearch]);

  const setQuery = useCallback(
    (q: string) => {
      setQueryState(q);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        performSearch(q);
      }, SEARCH_DEBOUNCE);
    },
    [performSearch]
  );

  const clear = useCallback(() => {
    setQueryState('');
    performSearch('');
  }, [performSearch]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return { query, setQuery, results, isLoading, error, clear };
}
