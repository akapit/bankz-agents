import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAgentRun } from '../useAgentRun';
import * as api from '../../services/api';

vi.mock('../../services/api');

describe('useAgentRun', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should initialize with correct default state', () => {
    const { result } = renderHook(() => useAgentRun());

    expect(result.current.isStarting).toBe(false);
    expect(result.current.isCancelling).toBe(false);
    expect(result.current.error).toBe(null);
    expect(typeof result.current.startRun).toBe('function');
    expect(typeof result.current.cancelRun).toBe('function');
  });

  it('should successfully start a run', async () => {
    const mockJobId = 'job-123';
    vi.mocked(api.startRun).mockResolvedValue({ jobId: mockJobId });

    const { result } = renderHook(() => useAgentRun());

    let returnedJobId: string;

    await act(async () => {
      returnedJobId = await result.current.startRun({
        conferenceId: 'test-conf',
        messageTemplate: 'Hello {firstName}',
        dryRun: true,
        rateLimitPerMinute: 120,
      });
    });

    expect(returnedJobId!).toBe(mockJobId);
    expect(result.current.isStarting).toBe(false);
    expect(result.current.error).toBe(null);
    expect(api.startRun).toHaveBeenCalledTimes(1);
  });

  it('should set isStarting to true while starting', async () => {
    let resolvePromise: (value: { jobId: string }) => void;
    const promise = new Promise<{ jobId: string }>((resolve) => {
      resolvePromise = resolve;
    });
    vi.mocked(api.startRun).mockReturnValue(promise);

    const { result } = renderHook(() => useAgentRun());

    act(() => {
      result.current.startRun({
        conferenceId: 'test-conf',
        messageTemplate: 'Hello',
        dryRun: true,
        rateLimitPerMinute: 120,
      });
    });

    expect(result.current.isStarting).toBe(true);

    await act(async () => {
      resolvePromise!({ jobId: 'job-123' });
      await promise;
    });

    expect(result.current.isStarting).toBe(false);
  });

  it('should handle start run error', async () => {
    const errorMessage = 'Network error';
    vi.mocked(api.startRun).mockRejectedValue(new Error(errorMessage));

    const { result } = renderHook(() => useAgentRun());

    await act(async () => {
      try {
        await result.current.startRun({
          conferenceId: 'test-conf',
          messageTemplate: 'Hello',
          dryRun: true,
          rateLimitPerMinute: 120,
        });
      } catch {
        // Expected to throw
      }
    });

    expect(result.current.isStarting).toBe(false);
    expect(result.current.error).toBe(errorMessage);
  });

  it('should successfully cancel a run', async () => {
    vi.mocked(api.cancelRun).mockResolvedValue(undefined);

    const { result } = renderHook(() => useAgentRun());

    await act(async () => {
      await result.current.cancelRun('job-123');
    });

    expect(result.current.isCancelling).toBe(false);
    expect(result.current.error).toBe(null);
    expect(api.cancelRun).toHaveBeenCalledWith({ jobId: 'job-123' });
  });

  it('should handle cancel run error', async () => {
    const errorMessage = 'Cannot cancel';
    vi.mocked(api.cancelRun).mockRejectedValue(new Error(errorMessage));

    const { result } = renderHook(() => useAgentRun());

    await act(async () => {
      try {
        await result.current.cancelRun('job-123');
      } catch {
        // Expected to throw
      }
    });

    expect(result.current.isCancelling).toBe(false);
    expect(result.current.error).toBe(errorMessage);
  });

  it('should clear error on new start run attempt', async () => {
    // First call fails
    vi.mocked(api.startRun).mockRejectedValueOnce(new Error('First error'));

    const { result } = renderHook(() => useAgentRun());

    await act(async () => {
      try {
        await result.current.startRun({
          conferenceId: 'test-conf',
          messageTemplate: 'Hello',
          dryRun: true,
          rateLimitPerMinute: 120,
        });
      } catch {
        // Expected
      }
    });

    expect(result.current.error).toBe('First error');

    // Second call succeeds
    vi.mocked(api.startRun).mockResolvedValueOnce({ jobId: 'job-123' });

    await act(async () => {
      await result.current.startRun({
        conferenceId: 'test-conf',
        messageTemplate: 'Hello',
        dryRun: true,
        rateLimitPerMinute: 120,
      });
    });

    expect(result.current.error).toBe(null);
  });
});
