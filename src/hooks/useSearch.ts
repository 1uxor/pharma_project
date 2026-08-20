import { useState, useCallback, useRef, useEffect } from 'react';
import type { Pharmacy } from '../types';
import { useApp } from '../context/AppContext';

interface UseSearchResult {
  query: string;
  setQuery: (q: string) => void;
  results: Pharmacy[];
  isLoading: boolean;
  error: string | null;
  clear: () => void;
}

/** Debounce delay for search input (ms) */
const SEARCH_DEBOUNCE = 500;

export function useSearch(city?: string): UseSearchResult {
  const { pharmacyProvider } = useApp();
  const [query, setQueryState] = useState('');
  const [results, setResults] = useState<Pharmacy[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const performSearch = useCallback(
    async (q: string) => {
      if (!q.trim()) {
        setResults([]);
        return;
      }
      setIsLoading(true);
      setError(null);
      try {
        const found = await pharmacyProvider.searchByName(q.trim(), city);
        setResults(found);
      } catch {
        setError('Search failed.');
      } finally {
        setIsLoading(false);
      }
    },
    [pharmacyProvider, city]
  );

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
    setResults([]);
    setError(null);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return { query, setQuery, results, isLoading, error, clear };
}
