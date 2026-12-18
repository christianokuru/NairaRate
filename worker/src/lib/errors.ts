/** Error carrying a short, log-safe code. Never put upstream bodies in it. */
export class SourceError extends Error {
  constructor(
    readonly code: string,
    readonly retryable = false,
  ) {
    super(code);
    this.name = 'SourceError';
  }
}

export function errorCode(err: unknown): string {
  if (err instanceof SourceError) return err.code;
  if (err instanceof Error && err.name === 'ZodError') return 'INVALID_SHAPE';
  return 'UNKNOWN';
}
