import type { RunRequest, RunResponse, StatusResponse, CancelRequest } from '../types/agent';

type MockJob = {
  jobId: string;
  request: RunRequest;
  status: StatusResponse;
  cancelled: boolean;
  progress: number;
};

class MockApiService {
  private jobs: Map<string, MockJob> = new Map();
  private jobCounter = 0;

  startRun(request: RunRequest): Promise<RunResponse> {
    return new Promise((resolve) => {
      setTimeout(() => {
        this.jobCounter++;
        const jobId = `job-${Date.now()}-${this.jobCounter}`;

        const total = Math.floor(Math.random() * 50) + 20;

        const mockJob: MockJob = {
          jobId,
          request,
          status: {
            jobId,
            status: 'queued',
            counts: {
              total,
              queued: total,
              processing: 0,
              sent: 0,
              failed: 0,
            },
            logs: [
              `[${new Date().toISOString()}] Job ${jobId} created`,
              `[${new Date().toISOString()}] Conference: ${request.conferenceId}`,
              `[${new Date().toISOString()}] Total recipients: ${total}`,
              `[${new Date().toISOString()}] Dry run: ${request.dryRun ? 'Yes' : 'No'}`,
              `[${new Date().toISOString()}] Rate limit: ${request.rateLimitPerMinute}/min`,
            ],
            startedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            error: null,
          },
          cancelled: false,
          progress: 0,
        };

        this.jobs.set(jobId, mockJob);
        this.simulateProgress(jobId);

        resolve({ jobId });
      }, 300);
    });
  }

  private simulateProgress(jobId: string): void {
    const job = this.jobs.get(jobId);
    if (!job) return;

    const interval = setInterval(() => {
      const currentJob = this.jobs.get(jobId);
      if (!currentJob) {
        clearInterval(interval);
        return;
      }

      if (currentJob.cancelled) {
        currentJob.status.status = 'cancelled';
        currentJob.status.updatedAt = new Date().toISOString();
        currentJob.status.logs.push(
          `[${new Date().toISOString()}] Job cancelled by user`
        );
        clearInterval(interval);
        return;
      }

      currentJob.progress += Math.random() * 15 + 5;

      if (currentJob.progress >= 100) {
        currentJob.progress = 100;

        // Small chance of failure
        const failed = Math.random() < 0.1;

        if (failed) {
          currentJob.status.status = 'failed';
          currentJob.status.counts.failed = currentJob.status.counts.total;
          currentJob.status.counts.queued = 0;
          currentJob.status.counts.processing = 0;
          currentJob.status.error = 'Simulated error: Connection timeout';
          currentJob.status.logs.push(
            `[${new Date().toISOString()}] ERROR: Connection timeout`,
            `[${new Date().toISOString()}] Job failed`
          );
        } else {
          currentJob.status.status = 'succeeded';
          currentJob.status.counts.sent = currentJob.status.counts.total;
          currentJob.status.counts.queued = 0;
          currentJob.status.counts.processing = 0;
          currentJob.status.logs.push(
            `[${new Date().toISOString()}] All messages sent successfully`,
            `[${new Date().toISOString()}] Job completed`
          );
        }

        currentJob.status.updatedAt = new Date().toISOString();
        clearInterval(interval);
      } else {
        if (currentJob.status.status === 'queued' && currentJob.progress > 10) {
          currentJob.status.status = 'running';
          currentJob.status.logs.push(
            `[${new Date().toISOString()}] Job started`
          );
        }

        const sent = Math.floor((currentJob.progress / 100) * currentJob.status.counts.total);
        const processing = Math.min(3, currentJob.status.counts.total - sent);
        const queued = currentJob.status.counts.total - sent - processing;
        const failed = Math.floor(Math.random() * 2); // Random failures

        currentJob.status.counts.sent = sent;
        currentJob.status.counts.processing = processing;
        currentJob.status.counts.queued = Math.max(0, queued);
        currentJob.status.counts.failed = failed;
        currentJob.status.updatedAt = new Date().toISOString();

        if (Math.random() < 0.3) {
          currentJob.status.logs.push(
            `[${new Date().toISOString()}] Sent ${sent}/${currentJob.status.counts.total} messages`
          );
        }
      }
    }, 800);
  }

  getStatus(jobId: string): Promise<StatusResponse> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const job = this.jobs.get(jobId);
        if (!job) {
          reject(new Error('Job not found'));
          return;
        }
        resolve({ ...job.status });
      }, 200);
    });
  }

  cancelRun(request: CancelRequest): Promise<void> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const job = this.jobs.get(request.jobId);
        if (!job) {
          reject(new Error('Job not found'));
          return;
        }

        if (job.status.status === 'succeeded' || job.status.status === 'failed' || job.status.status === 'cancelled') {
          reject(new Error('Cannot cancel a completed job'));
          return;
        }

        job.cancelled = true;
        resolve();
      }, 300);
    });
  }
}

export const mockApiService = new MockApiService();
