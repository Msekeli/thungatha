export type TaskError = {
  message?: unknown;
  code?: unknown;
  details?: unknown;
  hint?: unknown;
  retryAfterMs?: unknown;
  provider?: unknown;
  retryable?: unknown;
};

export type TaskRetryDetails = {
  record: TaskError | null;
  message: string;
  terminal: boolean;
  retryAfterMs: number;
};
