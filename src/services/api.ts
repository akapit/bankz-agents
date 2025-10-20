import type { RunRequest, RunResponse, StatusResponse, CancelRequest } from '../types/agent';
import { mockApiService } from './mockApi';

const isMockMode = import.meta.env.VITE_MOCK === '1';

async function fetchWithRetry(
  url: string,
  options: RequestInit,
  maxRetries = 3
): Promise<Response> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(url, options);

      // If 429, throw to retry
      if (response.status === 429) {
        throw new Error('Rate limited');
      }

      return response;
    } catch (error) {
      lastError = error as Error;

      if (attempt < maxRetries) {
        // Exponential backoff with jitter
        const backoff = Math.pow(2, attempt) * 1000;
        const jitter = Math.random() * 1000;
        await new Promise(resolve => setTimeout(resolve, backoff + jitter));
      }
    }
  }

  throw lastError || new Error('Request failed after retries');
}

export async function startRun(request: RunRequest): Promise<RunResponse> {
  if (isMockMode) {
    return mockApiService.startRun(request);
  }

  const response = await fetch(import.meta.env.VITE_RUN_WEBHOOK, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || `Failed to start run: ${response.statusText}`);
  }

  return response.json();
}

export async function getStatus(jobId: string): Promise<StatusResponse> {
  if (isMockMode) {
    return mockApiService.getStatus(jobId);
  }

  const url = `${import.meta.env.VITE_STATUS_WEBHOOK}?jobId=${encodeURIComponent(jobId)}`;
  const response = await fetchWithRetry(url, { method: 'GET' });

  if (!response.ok) {
    throw new Error(`Failed to get status: ${response.statusText}`);
  }

  return response.json();
}

export async function cancelRun(request: CancelRequest): Promise<void> {
  if (isMockMode) {
    return mockApiService.cancelRun(request);
  }

  const response = await fetch(import.meta.env.VITE_CANCEL_WEBHOOK, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || `Failed to cancel run: ${response.statusText}`);
  }
}
