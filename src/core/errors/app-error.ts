export class AppError extends Error {
  public readonly code: string;
  public readonly statusCode?: number;
  public readonly cause?: unknown;

  constructor(message: string, code = 'APP_ERROR', statusCode?: number, cause?: unknown) {
    super(message);
    this.name = new.target.name;
    this.code = code;
    this.statusCode = statusCode;
    this.cause = cause;
  }
}

export class HttpError extends AppError {
  constructor(message: string, statusCode: number, cause?: unknown) {
    super(message, 'HTTP_ERROR', statusCode, cause);
  }
}

export class ValidationError extends AppError {
  constructor(message: string, cause?: unknown) {
    super(message, 'VALIDATION_ERROR', 400, cause);
  }
}
