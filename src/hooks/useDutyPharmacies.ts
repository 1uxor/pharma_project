import { useState, useCallback } from 'react';
import type { DutySchedule } from '../types';
import { useApp } from '../context/AppContext';

interface UseDutyPharmaciesResult {
  schedules: DutySchedule[];
  isLoading: boolean;
  error: string | null;
  hasVerifiedSource: boolean;
  fetch: (city: string, date: string) => Promise<void>;
}

export function useDutyPharmacies(): UseDutyPharmaciesResult {
  const { dutyProvider } = useApp();
  const [schedules, setSchedules] = useState<DutySchedule[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(
    async (city: string, date: string) => {
      setIsLoading(true);
      setError(null);
      try {
        const results = await dutyProvider.fetchDutySchedules(city, date);
        setSchedules(results);
      } catch {
        setError('Failed to load duty schedules.');
      } finally {
        setIsLoading(false);
      }
    },
    [dutyProvider]
  );

  return {
    schedules,
    isLoading,
    error,
    hasVerifiedSource: dutyProvider.hasVerifiedSource(),
    fetch,
  };
}
