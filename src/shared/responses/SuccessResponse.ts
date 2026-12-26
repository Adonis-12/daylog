export class SuccessResponse<T> {
  readonly success = true;

  constructor(readonly data: T) {}
}
