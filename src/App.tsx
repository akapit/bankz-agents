import { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { AgentForm } from './components/AgentForm';
import { StatusCard } from './components/StatusCard';
import { HistoryTable } from './components/HistoryTable';
import { RunSidePanel } from './components/RunSidePanel';
import { ToastContainer } from './components/ToastContainer';
import { useToast } from './contexts/ToastContext';
import { useAgentRun } from './hooks/useAgentRun';
import { useStatus } from './hooks/useStatus';
import type { RunRequest, HistoryRun } from './types/agent';

const HISTORY_STORAGE_KEY = 'agent-run-history';

function App() {
  const [currentJobId, setCurrentJobId] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryRun[]>([]);
  const [selectedRun, setSelectedRun] = useState<HistoryRun | null>(null);

  const { addToast } = useToast();
  const { startRun, cancelRun, isStarting, isCancelling } = useAgentRun();
  const currentStatus = useStatus(currentJobId);

  // Load history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setHistory(parsed);
      } catch {
        // Ignore parse errors
      }
    }
  }, []);

  // Save history to localStorage
  useEffect(() => {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
  }, [history]);

  // Update history when current status changes
  useEffect(() => {
    if (!currentStatus) return;

    const duration =
      currentStatus.startedAt && currentStatus.updatedAt
        ? new Date(currentStatus.updatedAt).getTime() - new Date(currentStatus.startedAt).getTime()
        : null;

    setHistory((prev) => {
      const existingIndex = prev.findIndex((r) => r.jobId === currentStatus.jobId);

      const updatedRun: HistoryRun = {
        jobId: currentStatus.jobId,
        conferenceId: prev[existingIndex]?.conferenceId || 'unknown',
        dryRun: prev[existingIndex]?.dryRun ?? true,
        status: currentStatus.status,
        counts: currentStatus.counts,
        startedAt: currentStatus.startedAt || new Date().toISOString(),
        updatedAt: currentStatus.updatedAt,
        duration,
      };

      if (existingIndex >= 0) {
        const newHistory = [...prev];
        newHistory[existingIndex] = updatedRun;
        return newHistory;
      } else {
        return [updatedRun, ...prev].slice(0, 10);
      }
    });
  }, [currentStatus]);

  const handleStartRun = async (request: RunRequest) => {
    try {
      const jobId = await startRun(request);
      setCurrentJobId(jobId);

      // Add to history immediately
      const newRun: HistoryRun = {
        jobId,
        conferenceId: request.conferenceId,
        dryRun: request.dryRun,
        status: 'queued',
        counts: { total: 0, queued: 0, processing: 0, sent: 0, failed: 0 },
        startedAt: new Date().toISOString(),
        updatedAt: null,
        duration: null,
      };

      setHistory((prev) => [newRun, ...prev].slice(0, 10));

      addToast('Agent run started successfully', 'success');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to start run';
      addToast(message, 'error');
    }
  };

  const handleCancelRun = async () => {
    if (!currentJobId) return;

    try {
      await cancelRun(currentJobId);
      addToast('Run cancelled', 'info');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to cancel run';
      addToast(message, 'error');
    }
  };

  // Show toast when status becomes terminal
  useEffect(() => {
    if (currentStatus) {
      if (currentStatus.status === 'succeeded') {
        addToast(
          `Run completed successfully! Sent ${currentStatus.counts.sent} messages.`,
          'success'
        );
      } else if (currentStatus.status === 'failed') {
        addToast(`Run failed: ${currentStatus.error || 'Unknown error'}`, 'error');
      } else if (currentStatus.status === 'cancelled') {
        addToast('Run was cancelled', 'info');
      }
    }
  }, [currentStatus?.status, currentStatus?.counts.sent, currentStatus?.error, addToast]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Agent Form */}
          <div>
            <AgentForm onSubmit={handleStartRun} isRunning={isStarting || !!currentJobId} />
          </div>

          {/* Status Card */}
          <div>
            <StatusCard
              status={currentStatus}
              onCancel={handleCancelRun}
              isCancelling={isCancelling}
              pollError={currentStatus?.pollError || null}
              onRetryPoll={currentStatus?.retryPoll}
            />
          </div>
        </div>

        {/* History Table */}
        <div>
          <HistoryTable runs={history} onViewRun={setSelectedRun} />
        </div>
      </main>

      {/* Side Panel */}
      {selectedRun && (
        <RunSidePanel jobId={selectedRun.jobId} onClose={() => setSelectedRun(null)} />
      )}

      {/* Toasts */}
      <ToastContainer />
    </div>
  );
}

export default App;
