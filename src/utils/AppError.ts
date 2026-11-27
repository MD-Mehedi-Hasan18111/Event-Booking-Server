export class AppError extends Error {
  statusCode: number;
  errors?: Array<{ field: string; message: string }>;

  constructor(statusCode: number, message: string, errors?: Array<{ field: string; message: string }>) {
    super(message);
    this.statusCode = statusCode;
    this.message = message;
    this.errors = errors;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
