import type { NextFunction, Request, Response } from 'express';

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(statusCode: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(new AppError(404, 'NOT_FOUND', `Route not found: ${req.method} ${req.originalUrl}`));
}

const DB_UNAVAILABLE_CODES = new Set([
  'ECONNREFUSED',
  'ECONNRESET',
  'ETIMEDOUT',
  'ENOTFOUND',
  'EHOSTUNREACH',
  'ENETUNREACH',
]);

const MONGO_UNAVAILABLE_ERROR_NAMES = new Set([
  'MongoNetworkError',
  'MongoNetworkTimeoutError',
  'MongoServerSelectionError',
  'MongoNotConnectedError',
  'MongooseServerSelectionError',
  'MongoWaitQueueTimeoutError',
]);

function extractErrorCode(err: unknown): string | number | undefined {
  if (typeof err !== 'object' || err === null) return undefined;
  if ('code' in err) {
    const code = (err as { code?: unknown }).code;
    if (typeof code === 'string' || typeof code === 'number') {
      return code;
    }
  }
  return undefined;
}

function extractErrorName(err: unknown): string | undefined {
  if (typeof err !== 'object' || err === null) return undefined;
  if ('name' in err && typeof (err as { name?: unknown }).name === 'string') {
    return (err as { name: string }).name;
  }
  return undefined;
}

export function isDatabaseUnavailableError(err: unknown): boolean {
  const name = extractErrorName(err);
  if (name && MONGO_UNAVAILABLE_ERROR_NAMES.has(name)) {
    return true;
  }
  const code = extractErrorCode(err);
  if (typeof code === 'string' && DB_UNAVAILABLE_CODES.has(code)) {
    return true;
  }
  // MongoDB server shutdown / primary stepdown / host unreachable numeric codes
  if (typeof code === 'number' && (code === 6 || code === 7 || code === 89 || code === 91 || code === 189 || code === 10107)) {
    return true;
  }
  if (err instanceof AggregateError) {
    return err.errors.some((inner) => isDatabaseUnavailableError(inner));
  }
  return false;
}

export function isDuplicateKeyDatabaseError(err: unknown): boolean {
  const code = extractErrorCode(err);
  return code === 11000 || code === 11001;
}

export function mapDatabaseError(err: unknown): AppError | null {
  if (isDatabaseUnavailableError(err)) {
    return new AppError(
      503,
      'DATABASE_UNAVAILABLE',
      'Database service is currently unavailable.',
    );
  }
  return null;
}

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const requestId = req.headers['x-request-id']?.toString() ?? 'unknown';

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
        requestId,
        ...(err.details !== undefined ? { details: err.details } : {}),
      },
    });
    return;
  }

  const dbErr = mapDatabaseError(err);
  if (dbErr) {
    console.error(
      `[${requestId}] Database connectivity error (${extractErrorName(err) ?? extractErrorCode(err) ?? 'UNKNOWN'})`,
    );
    res.status(dbErr.statusCode).json({
      error: {
        code: dbErr.code,
        message: dbErr.message,
        requestId,
      },
    });
    return;
  }

  if (
    err instanceof SyntaxError &&
    'status' in err &&
    (err as { status?: unknown }).status === 400 &&
    'body' in err
  ) {
    res.status(400).json({
      error: {
        code: 'INVALID_JSON',
        message: 'Malformed JSON request body.',
        requestId,
      },
    });
    return;
  }

  console.error(`[${requestId}] Unhandled server error:`, err);
  res.status(500).json({
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected error occurred.',
      requestId,
    },
  });
}
