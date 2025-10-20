import { useState, useCallback } from 'react';
import type { RunRequest } from '../types/agent';
import * as api from '../services/api';

export type UseAgentRunReturn = {
  startRun: (payload: RunRequest) => Promise<string>;
  cancelRun: (jobId: string) => Promise<void>;
  isStarting: boolean;
  isCancelling: boolean;
  error: string | null;
};

export function useAgentRun(): UseAgentRunReturn {
  const [isStarting, setIsStarting] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startRun = useCallback(async (payload: RunRequest): Promise<string> => {
    setIsStarting(true);
    setError(null);

    try {
      const response = await api.startRun(payload);
      return response.jobId;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to start run';
      setError(errorMessage);
      throw err;
    } finally {
      setIsStarting(false);
    }
  }, []);

  const cancelRun = useCallback(async (jobId: string): Promise<void> => {
    setIsCancelling(true);
    setError(null);

    try {
      await api.cancelRun({ jobId });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to cancel run';
      setError(errorMessage);
      throw err;
    } finally {
      setIsCancelling(false);
    }
  }, []);

  return {
    startRun,
    cancelRun,
    isStarting,
    isCancelling,
    error,
  };
}
