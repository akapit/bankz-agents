import { useEffect, useRef } from 'react';
import { useStatus } from '../hooks/useStatus';

type RunSidePanelProps = {
  jobId: string;
  onClose: () => void;
};

export function RunSidePanel({ jobId, onClose }: RunSidePanelProps) {
  const status = useStatus(jobId);
  const panelRef = useRef<HTMLDivElement>(null);

  // Close on Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  // Focus trap
  useEffect(() => {
    const firstFocusable = panelRef.current?.querySelector<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    firstFocusable?.focus();
  }, []);

  if (!status) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex items-center justify-center">
        <div className="bg-white p-6 rounded-lg">
          <p className="text-gray-600">Loading...</p>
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

  const displayLogs = status.logs.slice(-50);

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <div
        ref={panelRef}
        className="fixed right-0 top-0 h-full w-full max-w-2xl bg-white shadow-2xl z-50 overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="panel-title"
      >
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 id="panel-title" className="text-lg font-semibold text-gray-900">
              Run Details
            </h2>
            <p className="text-sm text-gray-500 font-mono mt-1">{status.jobId}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded p-2"
            aria-label="Close panel"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Status Badge */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusColors[status.status]}`}
            >
              {status.status}
            </span>
          </div>

          {/* Progress */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Progress</label>
            <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
              <div className="h-full flex">
                {status.counts.sent > 0 && (
                  <div
                    className="bg-green-500"
                    style={{ width: `${(status.counts.sent / status.counts.total) * 100}%` }}
                  />
                )}
                {status.counts.processing > 0 && (
                  <div
                    className="bg-blue-500"
                    style={{ width: `${(status.counts.processing / status.counts.total) * 100}%` }}
                  />
                )}
                {status.counts.failed > 0 && (
                  <div
                    className="bg-red-500"
                    style={{ width: `${(status.counts.failed / status.counts.total) * 100}%` }}
                  />
                )}
              </div>
            </div>
            <div className="flex items-center justify-between text-xs text-gray-500 mt-2">
              <div className="flex gap-4">
                <span>Queued: {status.counts.queued}</span>
                <span>Processing: {status.counts.processing}</span>
                <span>Sent: {status.counts.sent}</span>
                <span>Failed: {status.counts.failed}</span>
              </div>
              <span className="font-medium">
                {status.counts.sent + status.counts.failed} / {status.counts.total}
              </span>
            </div>
          </div>

          {/* Timestamps */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Timeline</label>
            <div className="space-y-1 text-sm text-gray-600">
              {status.startedAt && (
                <p>Started: {new Date(status.startedAt).toLocaleString()}</p>
              )}
              {status.updatedAt && (
                <p>Last updated: {new Date(status.updatedAt).toLocaleString()}</p>
              )}
            </div>
          </div>

          {/* Error */}
          {status.error && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Error</label>
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800">
                {status.error}
              </div>
            </div>
          )}

          {/* Logs */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Logs ({displayLogs.length})
            </label>
            <div className="bg-gray-50 rounded-lg p-4 max-h-96 overflow-y-auto border border-gray-200">
              {displayLogs.length === 0 ? (
                <p className="text-xs text-gray-500">No logs yet.</p>
              ) : (
                <div className="space-y-1">
                  {displayLogs.map((log, idx) => (
                    <div key={idx} className="text-xs font-mono text-gray-700">
                      {log}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Polling Status */}
          {status.isPolling && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              <span>Live updates active</span>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
