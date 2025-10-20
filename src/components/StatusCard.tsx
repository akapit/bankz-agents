import { useState, useEffect, useRef } from 'react';
import type { StatusResponse } from '../types/agent';

type StatusCardProps = {
  status: StatusResponse | null;
  onCancel: () => void;
  isCancelling: boolean;
  pollError: string | null;
  onRetryPoll?: () => void;
};

export function StatusCard({ status, onCancel, isCancelling, pollError, onRetryPoll }: StatusCardProps) {
  const [logsExpanded, setLogsExpanded] = useState(true);
  const logsEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll logs
  useEffect(() => {
    if (logsExpanded && logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [status?.logs, logsExpanded]);

  if (!status) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Status</h2>
        <div className="text-center py-8 text-gray-500">
          <svg className="w-12 h-12 mx-auto mb-3 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <p className="text-sm">No active run. Start a new agent run to see status here.</p>
        </div>
      </div>
    );
  }

  const statusColors: Record<string, string> = {
    idle: 'bg-gray-100 text-gray-800',
    queued: 'bg-blue-100 text-blue-800',
    running: 'bg-yellow-100 text-yellow-800',
    succeeded: 'bg-green-100 text-green-800',
    failed: 'bg-red-100 text-red-800',
    cancelled: 'bg-gray-100 text-gray-800',
  };

  const canCancel = status.status === 'queued' || status.status === 'running';
  const displayLogs = status.logs.slice(-50);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Status</h2>
          <p className="text-sm text-gray-500 mt-1 font-mono">{status.jobId}</p>
        </div>
        <span
          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${statusColors[status.status]}`}
        >
          {status.status}
        </span>
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
          <span>Progress</span>
          <span>{status.counts.sent} / {status.counts.total} sent</span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
          <div className="h-full flex">
            {status.counts.sent > 0 && (
              <div
                className="bg-green-500 transition-all duration-300"
                style={{ width: `${(status.counts.sent / status.counts.total) * 100}%` }}
                title={`Sent: ${status.counts.sent}`}
              />
            )}
            {status.counts.processing > 0 && (
              <div
                className="bg-blue-500 transition-all duration-300"
                style={{ width: `${(status.counts.processing / status.counts.total) * 100}%` }}
                title={`Processing: ${status.counts.processing}`}
              />
            )}
            {status.counts.failed > 0 && (
              <div
                className="bg-red-500 transition-all duration-300"
                style={{ width: `${(status.counts.failed / status.counts.total) * 100}%` }}
                title={`Failed: ${status.counts.failed}`}
              />
            )}
          </div>
        </div>
        <div className="flex items-center justify-between text-xs text-gray-500 mt-2">
          <div className="flex gap-4">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 bg-gray-300 rounded-full" />
              Queued: {status.counts.queued}
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 bg-blue-500 rounded-full" />
              Processing: {status.counts.processing}
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 bg-green-500 rounded-full" />
              Sent: {status.counts.sent}
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 bg-red-500 rounded-full" />
              Failed: {status.counts.failed}
            </span>
          </div>
        </div>
      </div>

      {/* Timestamps */}
      <div className="text-sm text-gray-600 space-y-1 mb-4">
        {status.startedAt && (
          <p>Started: {new Date(status.startedAt).toLocaleString()}</p>
        )}
        {status.updatedAt && (
          <p>Last updated: {new Date(status.updatedAt).toLocaleString()}</p>
        )}
      </div>

      {/* Error */}
      {status.error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800">
          <p className="font-medium">Error:</p>
          <p className="mt-1">{status.error}</p>
        </div>
      )}

      {/* Poll Error */}
      {pollError && (
        <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800">
          <p className="font-medium">Network issue:</p>
          <p className="mt-1">{pollError}</p>
          {onRetryPoll && (
            <button
              onClick={onRetryPoll}
              className="mt-2 text-xs text-yellow-900 underline hover:no-underline focus:outline-none focus:ring-2 focus:ring-yellow-500 rounded"
            >
              Retry polling
            </button>
          )}
        </div>
      )}

      {/* Cancel Button */}
      {canCancel && (
        <button
          onClick={onCancel}
          disabled={isCancelling}
          className="w-full mb-4 px-4 py-2 bg-red-50 text-red-700 font-medium rounded-lg hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed border border-red-200 transition-colors"
        >
          {isCancelling ? 'Cancelling...' : 'Cancel Run'}
        </button>
      )}

      {/* Logs */}
      <div>
        <button
          onClick={() => setLogsExpanded(!logsExpanded)}
          className="flex items-center justify-between w-full text-sm font-medium text-gray-700 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded p-1"
          aria-expanded={logsExpanded}
        >
          <span>Logs ({displayLogs.length})</span>
          <svg
            className={`w-5 h-5 transition-transform ${logsExpanded ? 'rotate-180' : ''}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {logsExpanded && (
          <div className="mt-3 bg-gray-50 rounded-lg p-3 max-h-64 overflow-y-auto border border-gray-200">
            {displayLogs.length === 0 ? (
              <p className="text-xs text-gray-500">No logs yet.</p>
            ) : (
              <div className="space-y-1">
                {displayLogs.map((log, idx) => (
                  <div key={idx} className="text-xs font-mono text-gray-700">
                    {log}
                  </div>
                ))}
                <div ref={logsEndRef} />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
