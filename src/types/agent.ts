export type AgentStatus = "idle" | "queued" | "running" | "succeeded" | "failed" | "cancelled";

export type Counts = {
  total: number;
  queued: number;
  processing: number;
  sent: number;
  failed: number;
};

export type StatusResponse = {
  jobId: string;
  status: AgentStatus;
  counts: Counts;
  logs: string[];
  startedAt: string | null;
  updatedAt: string | null;
  error: string | null;
};

export type RunRequest = {
  conferenceId: string;
  messageTemplate: string;
  dryRun: boolean;
  rateLimitPerMinute: number;
};

export type RunResponse = {
  jobId: string;
};

export type CancelRequest = {
  jobId: string;
};

export type HistoryRun = {
  jobId: string;
  conferenceId: string;
  dryRun: boolean;
  status: AgentStatus;
  counts: Counts;
  startedAt: string;
  updatedAt: string | null;
  duration: number | null; // in milliseconds
};

export type ToastType = "success" | "error" | "info" | "warning";

export type Toast = {
  id: string;
  type: ToastType;
  message: string;
};
