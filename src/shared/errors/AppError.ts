export class AppError extends Error {
  constructor(
    readonly statusCode: number,
    readonly errorName: string,
    message = errorName,
  ) {
    super(message);
    this.name = errorName;
    if (!Number.isInteger(statusCode) || statusCode < 400 || statusCode > 599) {
      throw new RangeError("Expected an HTTP error status between 400 and 599");
    }
  }
}
