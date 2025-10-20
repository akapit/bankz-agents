import { useState, useEffect, useRef, useCallback } from 'react';
import type { StatusResponse } from '../types/agent';
import * as api from '../services/api';

const POLL_INTERVAL = 2000;
const MAX_POLL_DURATION = 120000; // 2 minutes

export type UseStatusReturn = StatusResponse & {
  isPolling: boolean;
  pollError: string | null;
  retryPoll: () => void;
};

export function useStatus(jobId: string | null): UseStatusReturn | null {
  const [status, setStatus] = useState<StatusResponse | null>(null);
  const [isPolling, setIsPolling] = useState(false);
  const [pollError, setPollError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const pollStartTimeRef = useRef<number | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchStatus = useCallback(async () => {
    if (!jobId) return;

    try {
      const response = await api.getStatus(jobId);
      setStatus(response);
      setPollError(null);

      // Stop polling if status is terminal
      if (
        response.status === 'succeeded' ||
        response.status === 'failed' ||
        response.status === 'cancelled'
      ) {
        setIsPolling(false);
        if (abortControllerRef.current) {
          abortControllerRef.current.abort();
          abortControllerRef.current = null;
        }
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch status';
      setPollError(errorMessage);
    }
  }, [jobId]);

  const startPolling = useCallback(() => {
    if (!jobId) return;

    setPollError(null);
    setIsPolling(true);
    pollStartTimeRef.current = Date.now();

    abortControllerRef.current = new AbortController();

    const poll = async () => {
      if (abortControllerRef.current?.signal.aborted) return;

      // Check if we've exceeded max poll duration
      if (pollStartTimeRef.current && Date.now() - pollStartTimeRef.current > MAX_POLL_DURATION) {
        setIsPolling(false);
        setPollError('Polling timed out after 2 minutes. Click retry to continue.');
        return;
      }

      await fetchStatus();

      if (!abortControllerRef.current?.signal.aborted && isPolling) {
        timeoutRef.current = setTimeout(poll, POLL_INTERVAL);
      }
    };

    poll();
  }, [jobId, fetchStatus, isPolling]);

  const retryPoll = useCallback(() => {
    pollStartTimeRef.current = null;
    startPolling();
  }, [startPolling]);

  useEffect(() => {
    if (jobId) {
      startPolling();
    }

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      setIsPolling(false);
    };
  }, [jobId, startPolling]);

  if (!status) return null;

  return {
    ...status,
    isPolling,
    pollError,
    retryPoll,
  };
}
